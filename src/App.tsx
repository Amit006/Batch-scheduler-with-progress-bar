import React, { useState, useEffect, useRef } from 'react';
import './App.css';

const batchSize = 1000;

// Generate mock data
const generateMockData = (num: Number) => {
  return Array.from({ length: num }, (_, i) => ({
    id: i + 1,
    value: `Record ${i + 1}`,
  }));
};

function App() {
  const data = useRef(generateMockData(500000)); // Mock data records
  const [progress, setProgress] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  const totalBatches = Math.ceil(data.current.length / batchSize);
  const timerRef = useRef(null);

  const fakeApiCall = (chunk) => {
    // Simulates API call with network delay (replace this with actual API call)
    return new Promise((resolve) =>
      setTimeout(() => {
        console.log(
          `Processed batch with records ${chunk[0].id} to ${
            chunk[chunk.length - 1].id
          }`
        );
        resolve();
      }, 100)
    );
  };

  const processBatch = async (index) => {
    const chunk = data.current.slice(
      index * batchSize,
      (index + 1) * batchSize
    );
    await fakeApiCall(chunk);
    setCurrentIndex(index + 1);
    setProgress(((index + 1) / totalBatches) * 100);
  };

  useEffect(() => {
    if (isRunning && currentIndex < totalBatches) {
      timerRef.current = setTimeout(async () => {
        await processBatch(currentIndex);
      }, 200);
    } else if (currentIndex >= totalBatches) {
      setIsRunning(false); // Finished all batches
    }
    return () => clearTimeout(timerRef.current);
  }, [currentIndex, isRunning]);

  return (
    <div>
      <div style={{ border: '1px solid #000', width: '300px' }}>
        <div
          style={{
            width: `${progress}%`,
            height: '20px',
            backgroundColor: 'green',
            transition: 'width 0.3s',
          }}
        />
      </div>
      <p>{Math.round(progress)}% completed</p>
      <button
        onClick={() => setIsRunning(true)}
        disabled={isRunning || currentIndex >= totalBatches}
      >
        {currentIndex === 0 ? 'Start' : 'Resume'}
      </button>
      <button onClick={() => setIsRunning(false)} disabled={!isRunning}>
        Pause
      </button>
      {currentIndex >= totalBatches && <p>Processing completed!</p>}
    </div>
  );
}

export default App;
