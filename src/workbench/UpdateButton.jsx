import React, { useEffect, useRef } from 'react';
import { isEnglish, subscribeLanguage } from '../i18n.js';
import { mountUpdatePanel } from './update-panel.js';

export function UpdateButton({ api, unsaved }) {
  const host = useRef(null);
  useEffect(() => {
    if (!api?.appUpdate) return;
    return mountUpdatePanel(host.current, {
      plugin: true, run: api.appUpdate, english: isEnglish, subscribe: subscribeLanguage,
      blocked: () => unsaved?.current?.(),
    });
  }, [api, unsaved]);
  return <span className="stg-updates" ref={host}/>;
}
