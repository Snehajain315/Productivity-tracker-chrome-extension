import React, { useEffect, useState } from "react";
import "./App.css";

export default function App() {
  const [timeData, setTimeData] = useState({});

  useEffect(() => {
    if(typeof chrome !== "undefined" && chrome.storage){
    chrome.storage.local.get(["timeData"], (result) => {
      setTimeData(result.timeData || {});
    });
  }
  else {
    console.warn("Chrome APIs not available — are you running locally?");
  } 
  }, []);
  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${minutes}m ${sec}s`;
  };  

  const clearData = () => {
    chrome.storage.local.clear(() => setTimeData({}));
  };

  return (
    <div className="popup-container">
      <h2>⏱ Productivity Tracker</h2>
      {Object.keys(timeData).length === 0 ? (
        <p>No data yet. Start browsing!</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Website</th>
              <th>Time Spent</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(timeData).map(([domain, seconds]) => (
              <tr key={domain}>
                <td>{domain}</td>
                <td>{formatTime(seconds)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <button onClick={clearData} className="clear-btn">
        Clear Data
      </button>
    </div>
  );
}
