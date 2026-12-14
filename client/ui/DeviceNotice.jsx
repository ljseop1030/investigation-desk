import { useState } from 'react';
import S from './strings.js';
import { useGame } from './GameProvider.jsx';

export function DeviceNotice({ notice, onClose }) {
  const { notify } = useGame();
  const [skip, setSkip] = useState(false);

  return (
    <div className="notice">
      <div className="notice-body sunken">
        <div className="doc-title">{notice.title}</div>
        <div className="doc-meta">{notice.from}</div>

        <p className="notice-lead">{notice.lead}</p>

        <ol className="notice-list">
          {notice.items.map((t, i) => (
            <li key={i}>{t}</li>
          ))}
        </ol>

        <div className="notice-contact">{notice.contact}</div>
      </div>

      <div className="notice-foot">
        <label className="notice-skip">
          <input type="checkbox" checked={skip} onChange={(e) => setSkip(e.target.checked)} />
          {S.notice.dontShowAgain}
        </label>
        <button
          className="btn btn-default"
          type="button"
          onClick={() => {
            if (skip) notify({ kind: 'sys', text: notice.alwaysShown });
            onClose();
          }}
        >
          {S.common.confirm}
        </button>
      </div>
    </div>
  );
}
