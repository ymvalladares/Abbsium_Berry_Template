import { useState, useEffect, useRef } from 'react';
import { useNotification } from 'contexts/NotificationContext';
import { useNavigate } from 'react-router-dom';
import { clippingAPI } from 'services/AxiosService';
import { clippingSignalR } from 'services/ClippingSignalRService';

import ClippingAgentPipeline from './ClippingAgentPipeline';

const transformClipData = (c) => {
  const hashtags = c.hashtags ? (typeof c.hashtags === 'string' ? c.hashtags.split(',') : c.hashtags) : ['#viral', '#fyp', '#trending'];
  const hooks = c.hookText ? [c.hookText] : ['Wait for it...'];
  return {
    id: c.id,
    progress: 100,
    status: 'ready',
    viralScore: Math.round(c.engagementScore || 75),
    hookTime: `${Math.floor(c.startTimeSeconds / 60)}:${String(c.startTimeSeconds % 60).padStart(2, '0')}`,
    hashtags,
    hooks,
    bestTime: c.bestTimeToPost || '9:00 AM',
    videoUrl: c.videoUrl,
    thumbnailUrl: c.thumbnailUrl,
    title: c.title,
    description: c.description,
    duration: c.durationSeconds
  };
};

export default function ClippingAgent() {
  const notify = useNotification();
  const navigate = useNavigate();

  const [url, setUrl] = useState('');
  const [clipCount, setClipCount] = useState(5);
  const [aspectRatio, setAspectRatio] = useState('9:16');
  const [isGenerating, setIsGenerating] = useState(false);
  const [startGen, setStartGen] = useState(false);
  const [currentJobId, setCurrentJobId] = useState(null);
  const [jobStatus, setJobStatus] = useState('pending');
  const [jobProgress, setJobProgress] = useState(0);
  const [jobMessage, setJobMessage] = useState('');
  const [generatedClips, setGeneratedClips] = useState([]);

  const notifyRef = useRef(notify);
  notifyRef.current = notify;

  useEffect(() => {
    clippingSignalR.start();

    const unsubscribe = clippingSignalR.onStatusChange(async (type, data) => {
      if (type === 'progress') {
        if (data.jobId !== currentJobId) return;
        setJobStatus(data.status);
        setJobProgress(data.progress);
        setJobMessage(data.message || '');
      } else if (type === 'completed') {
        if (data.jobId !== currentJobId) return;
        setJobStatus('completed');
        setJobProgress(100);
        try {
          const res = await clippingAPI.getJob(data.jobId);
          const job = res.data;
          if (job.clips && job.clips.length > 0) {
            const clips = job.clips.map(transformClipData);
            setGeneratedClips(clips);
            setIsGenerating(false);
            notifyRef.current.success(`${clips.length} clips generated successfully!`, 'Clips Ready');
          }
        } catch (err) {
          console.error('Failed to fetch completed job:', err);
          setIsGenerating(false);
        }
      } else if (type === 'failed') {
        if (data.jobId !== currentJobId) return;
        setJobStatus('failed');
        setJobProgress(0);
        setIsGenerating(false);
        notifyRef.current.error(data.error || 'Clip generation failed', 'Error');
      }
    });

    return () => {
      unsubscribe();
    };
  }, [currentJobId]);

  return (
    <ClippingAgentPipeline
      url={url}
      setUrl={setUrl}
      clipCount={clipCount}
      setClipCount={setClipCount}
      aspectRatio={aspectRatio}
      setAspectRatio={setAspectRatio}
      isGenerating={isGenerating}
      startGen={startGen}
      setStartGen={setStartGen}
      currentJobId={currentJobId}
      jobStatus={jobStatus}
      jobProgress={jobProgress}
      jobMessage={jobMessage}
      generatedClips={generatedClips}
      setGeneratedClips={setGeneratedClips}
      setIsGenerating={setIsGenerating}
      setCurrentJobId={setCurrentJobId}
      setJobStatus={setJobStatus}
      setJobProgress={setJobProgress}
      setJobMessage={setJobMessage}
      clippingAPI={clippingAPI}
      clippingSignalR={clippingSignalR}
      notify={notify}
      navigate={navigate}
    />
  );
}
