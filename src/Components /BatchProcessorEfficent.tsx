import React, { useState, useEffect, useRef } from 'react';

type RecordType = { id: number; value: string };

const batchSize = 1000;
const concurrencyLimit = 3;

// Generator function to yield chunks lazily
function* chunkGenerator(data: RecordType[], size: number): Generator<RecordType[]> {
  for (let i = 0; i < data.length; i += size) {
    yield data.slice(i, i + size);
  }
}

interface BatchProcessorController {
  start: () => void;
  pause: () => void;
  resume: () => void;
  getProgress: () => number;
}

function createBatchProcessor(
  data: RecordType[],
  batchSize: number,
  concurrency: number,
  onProgress: (progress: number) => void
): BatchProcessorController {
  let generator = chunkGenerator(data, batchSize);
  let activeWorkers = 0;
  let currentBatchIndex = 0;
  let totalBatches = Math.ceil(data.length / batchSize);
  let isPaused = false;
  let stopped = false;

  const processBatch = async (batch: RecordType[], index: number) => {
    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 200));
    console.log(`Processed batch ${index + 1} (${batch.length} records)`);
  };

  const runWorker = async () => {
    while (!isPaused && !stopped) {
      const next = generator.next();
      if (next.done) break;
      const batch = next.value;
      try {
        activeWorkers++;
        await processBatch(batch, currentBatchIndex);
        currentBatchIndex++;
        onProgress((currentBatchIndex / totalBatches) * 100);
      } finally {
        activeWorkers--;
      }
    }
  };

  const start = () => {
    if (stopped) return;
    if (!isPaused && activeWorkers > 0) return; // already running
    isPaused = false;
    for (let i = 0; i < concurrency; i++) {
      runWorker();
    }
  };

  const pause = () => {
    isPaused = true;
  };

  const resume = () => {
    if (!isPaused) return;
    isPaused = false;
    for (let i = 0; i < concurrency; i++) {
      runWorker();
    }
  };

  const getProgress = () => (currentBatchIndex / totalBatches) * 100;

  return { start, pause, resume, getProgress };
}

// React component integrating batch processor controller
const BatchProcessorEfficent: React.FC = () => {
  const [progress, setProgress] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const processorRef = useRef<BatchProcessorController | null>(null);

  // Create mock data once on mount
  const data = useRef(
    Array.from({ length: 500000 }, (_, i) => ({ id: i + 1, value: `Record ${i + 1}` }))
  );

  useEffect(() => {
    processorRef.current = createBatchProcessor(data.current, batchSize, concurrencyLimit, (p) => {
      setProgress(p);
      if (p >= 100) setIsRunning(false);
    });
  }, []);

  const handleStart = () => {
    if (!processorRef.current) return;
    processorRef.current.start();
    setIsRunning(true);
  };

  const handlePause = () => {
    processorRef.current?.pause();
    setIsRunning(false);
  };

  const handleResume = () => {
    processorRef.current?.resume();
    setIsRunning(true);
  };

  return (
    <div>
      <div style={{ border: '1px solid black', width: '300px', height: '20px', marginBottom: '8px' }}>
        <div
          style={{
            width: `${progress}%`,
            height: '100%',
            backgroundColor: 'green',
            transition: 'width 0.3s',
          }}
        />
      </div>
      <p>{progress.toFixed(2)}% completed</p>
      {!isRunning && progress === 0 && <button onClick={handleStart}>Start</button>}
      {isRunning && <button onClick={handlePause}>Pause</button>}
      {!isRunning && progress > 0 && progress < 100 && <button onClick={handleResume}>Resume</button>}
      {progress >= 100 && <p>Processing completed!</p>}
    </div>
  );
};

export default BatchProcessorEfficent;
