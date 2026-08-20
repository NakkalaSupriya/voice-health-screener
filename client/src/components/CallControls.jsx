export default function CallControls({ active, recording, onStart, onEnd, onRecordStart, onRecordStop }) {
  return <div className="controls">
    {!active ? <button className="primary" onClick={onStart}>Start Call</button> : <>
      {!recording ? <button className="primary" onClick={onRecordStart}>🎙️ Speak</button> :
        <button className="danger" onClick={onRecordStop}>⏹ Stop & Send</button>}
      <button className="secondary" onClick={onEnd}>End Call</button>
    </>}
  </div>;
}
