import { language, tr } from '../i18n.js';
import { experienceCSS } from './experience-style.js';
import { studioThemeCSS, PaletteSwitch } from './studio-theme.js';
import React, { useEffect, useRef, useState } from 'react';
import { Icon } from './Navigation.jsx';
import { operationId } from './model.js';
import { newLearningCSS } from './new-learning-style.js';

import { validateLearningName } from '../learning-name.js';

/**
 * A full, quiet page for naming a new learning space. It creates only the
 * folder through the host. Goals, baseline, sessions and drafts belong to the
 * guided conversation that starts after onReady.
 */
export function NewLearningWizard({ api, onCancel, onReady }) {
  const [name, setName] = useState('');
  const [pending, setPending] = useState(false);
  const [fieldError, setFieldError] = useState('');
  const [serverError, setServerError] = useState('');
  const [createdPath, setCreatedPath] = useState('');
  const [notice, setNotice] = useState('');
  const inputRef = useRef(null), pendingRef = useRef(false), mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    const frame = requestAnimationFrame(() => { if (mounted.current) inputRef.current?.focus(); });
    return () => { mounted.current = false; cancelAnimationFrame(frame); };
  }, []);

  async function submit(event) {
    event.preventDefault();
    if (pendingRef.current) return;
    const problem = validateLearningName(name);
    if (problem) {
      setFieldError(problem);
      setServerError('');
      setCreatedPath('');
      setNotice('');
      inputRef.current?.focus();
      return;
    }

    pendingRef.current = true;
    setPending(true);
    setFieldError('');
    setServerError('');
    setCreatedPath('');
    setNotice('');

    let result;
    try {
      // Only the two server-supported fields. The host owns folder selection
      // and returns the absolute created path; we never send one ourselves.
      result = await api.createLearning({ name, operationId: operationId() });
    } catch (error) {
      if (mounted.current) {
        setServerError(error?.message || tr('学习空间未能创建，请稍后再试。', "Couldn’t create the learning space. Try again later."));
        if (error?.details?.createdPath) setCreatedPath(String(error.details.createdPath));
      }
      return;
    } finally {
      pendingRef.current = false;
      if (mounted.current) setPending(false);
    }

    if (!mounted.current) return;
    if (result?.cancelled) {
      setNotice(tr('已取消选择，填写内容仍然保留。', "Cancelled. Your entries are still here."));
      return;
    }
    onReady(result.workspace);
  }

  function changeName(event) {
    setName(event.target.value);
    if (fieldError) setFieldError('');
    if (!createdPath) setServerError('');
    setNotice('');
  }

  return <section className="stgw-onboarding" lang={language()} aria-labelledby="stgw-onboarding-title" aria-busy={pending}
    onKeyDown={event => {
      if (event.key === 'Escape' && !event.nativeEvent.isComposing && !pendingRef.current) {
        event.preventDefault(); event.stopPropagation(); onCancel();
      }
    }}>
    <style>{newLearningCSS}{experienceCSS}{studioThemeCSS}</style>
    <div className="stgw-onboarding-shell">
      <header className="stgw-onboarding-top">
        <div className="stgw-onboarding-brand">
          <span className="stgw-onboarding-brand-mark"><Icon name="book" size={18}/></span>
          <span><strong>StepsToGreat</strong><small>{tr("学习空间", "Learning spaces")}</small></span>
        </div>
        <div className="stgw-onboarding-settings"><PaletteSwitch compact/></div>
        <button className="stgw-onboarding-back" type="button" disabled={pending} onClick={onCancel}>
          <Icon name="back" size={15}/>{tr("返回学习空间", "Back to spaces")}
        </button>
      </header>

      <div className="stgw-onboarding-layout">
        <main className="stgw-onboarding-main">
          <h1 id="stgw-onboarding-title">{tr("给学习空间起个名字", "Name your learning space")}</h1>
          <p className="stgw-onboarding-intro">{tr("接下来选一个存放位置。创建后，你可以和导师商量第一课学什么。", "Choose where to keep your folder next. Then plan the first lesson with your tutor.")}</p>

          <form className="stgw-onboarding-card" onSubmit={submit} noValidate>
            <div className="stgw-onboarding-field" data-invalid={!!fieldError}>
              <div className="stgw-onboarding-label-row">
                <label htmlFor="stgw-learning-name">{tr("学习空间名称", "Space name")}</label>
                <span className="stgw-onboarding-required">{tr("必填", "Required")}</span>
              </div>
              <input
                id="stgw-learning-name"
                ref={inputRef}
                type="text"
                value={name}
                maxLength={80}
                required
                aria-required="true"
                aria-invalid={!!fieldError}
                aria-describedby={`stgw-learning-name-help${fieldError ? ' stgw-learning-name-error' : ''}`}
                autoComplete="off"
                spellCheck={false}
                disabled={pending}
                placeholder={tr("比如，旅行英语或手机摄影", "For example, travel English or phone photography")}
                onChange={changeName}
              />
              <p className="stgw-onboarding-help" id="stgw-learning-name-help"><Icon name="folder" size={14}/>
                {name.trim() && !validateLearningName(name)
                  ? <span>{tr('将在所选位置新建文件夹「', 'New folder in the selected location: “')}{name.trim()}{tr('」', '”')}</span>
                  : tr("这也是学习文件夹的名称，最多 80 个字符。", "This will also be the folder name. Use up to 80 characters.")}
              </p>
              {fieldError && <p className="stgw-onboarding-field-error" id="stgw-learning-name-error" role="alert">{fieldError}</p>}
            </div>

            <div className="stgw-onboarding-actions">
              <button className="stgw-onboarding-primary" type="submit" disabled={pending} data-pending={pending || undefined}>
                {pending ? <span className="stgw-onboarding-spinner" aria-hidden="true"/> : <Icon name="arrow" size={15}/>}
                {pending ? tr('等待系统选择位置…', "Waiting for a location…") : tr('选择位置并创建学习空间', "Choose location and create")}
              </button>
              <button className="stgw-onboarding-secondary" type="button" disabled={pending} onClick={onCancel}>{tr("取消", "Cancel")}</button>
            </div>

            {(pending || notice) && <p className="stgw-onboarding-status" role="status">
              {pending ? tr('正在等待系统选择存放位置；选定后会初始化学习空间，请不要关闭此页面。', "Choose a location in the system dialog. Leave this page open while the space is created.") : notice}
            </p>}

            {serverError && <div className="stgw-onboarding-alert" role="alert">
              <p className="stgw-onboarding-alert-message">{serverError}</p>
              {createdPath && <p className="stgw-onboarding-created-path">{tr("已保留的目录：", "Folder kept: ")}<code>{createdPath}</code></p>}
              <p className="stgw-onboarding-alert-hint">{createdPath ? tr('文件已保留，请通过导入学习空间继续。', "Your files are safe. Import the folder to continue.") : tr('修改后可重新选择存放位置，不会覆盖已有文件。', "Edit the name and choose a location again. Existing files will stay intact.")}</p>
            </div>}
          </form>
        </main>


      </div>

      <footer className="stgw-onboarding-footer">
        <span>{tr("已有同名目录不会被覆盖。", "Existing folders with the same name won’t be overwritten.")}</span>
        <span>{tr("学习文件保存在本地文件夹，不依赖聊天记录。", "Learning files stay in a local folder, separate from your chat history.")}</span>
      </footer>
    </div>
  </section>;
}
