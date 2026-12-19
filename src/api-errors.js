// Translate known service failures at the display boundary. The host keeps
// stable codes, status and recovery details for every caller.
const messages = new Map(Object.entries({
  UNAUTHENTICATED: 'Your DSH sign-in expired. Reopen DSH and sign in again.',
  TRANSPORT_ERROR: 'Can’t connect to DSH. Check the connection and try again.',
  INVALID_RESPONSE: 'DSH did not return workbench data. Check that the plugin is loaded.',
  ACCESS_DENIED: 'Access denied. Check the folder permissions.',
  DOCUMENT_NOT_FOUND: 'Document not found. Refresh your course files.',
  DOCUMENT_TOO_LARGE: 'This document exceeds the 8 MiB limit.',
  INVALID_DOCUMENT: 'Use a valid text document of up to 8 MiB.',
  INVALID_ENCODING: 'Save the document as UTF-8 and try again.',
  INVALID_ANSWERS: 'Check your answers against the latest questions and try again.',
  INVALID_HISTORY: 'This version is unavailable. Refresh the version history.',
  INVALID_LEARNING_NAME: 'Choose a valid folder name of up to 80 characters.',
  INVALID_LEARNING_REQUEST: 'Use the learning space dialog to select a folder.',
  INVALID_MODEL: 'Check the model details and try again.',
  INVALID_MODELS: 'The model library could not be read. Check the file before retrying.',
  INVALID_OPERATION: 'Reopen the dialog and try again.',
  INVALID_PATH: 'This path is not available. Choose a valid location.',
  INVALID_SCAFFOLD: 'The bundled learning framework is incomplete or damaged. Reinstall the plugin.',
  INVALID_STATE: 'Couldn’t read the workbench state. Reopen this learning space.',
  LEARNING_FOLDER_EXISTS: 'This folder already exists. Choose another name or use Import existing. Your files are unchanged.',
  LEARNING_SETUP_INCOMPLETE: 'Setup did not finish. The folder was kept. Check disk space and permissions. If initialization finished, use Import existing.',
  MODELS_FULL: 'The model library is full. Remove a saved model before adding another.',
  NOT_STG_WORKSPACE: 'Choose the root of a StepsToGreat folder containing 我的学习/00-学习档案.md and the tutor protocol or initialization marker.',
  OPERATION_CONFLICT: 'That request identifier has already been used. Start a new request.',
  OPERATION_RECOVERY_REQUIRED: 'Check the file on disk before retrying. An earlier operation may have completed.',
  PAYLOAD_TOO_LARGE: 'This request is too large. Reduce its size and try again.',
  PICKER_BUSY: 'Finish or cancel the open folder dialog first.',
  PICKER_UNAVAILABLE: 'Couldn’t open the folder picker. Try again in DSH Desktop.',
  STATE_CONFLICT: 'This space changed in another window. Refresh before retrying.',
  UNSUPPORTED_ASSET: 'This image is unavailable or unsupported.',
  UNSUPPORTED_DOCUMENT: 'Choose a Markdown or plain text document.',
  VERSION_CONFLICT: 'The file changed on disk. Compare versions before saving.',
  VERSION_REQUIRED: 'Reload the document to get its current version before saving.',
  WORKSPACE_IO_ERROR: 'Couldn’t access the files. Check the folder permissions and free disk space.',
  WORKSPACE_NOT_FOUND: 'Learning space unavailable. Select the folder again or import it.',
}));

const importHints = new Map(Object.entries({
  unavailable: 'Check that the folder still exists and that you can read it.',
  incomplete: 'This folder still contains .stg-initializing. Wait for setup to finish. If it stopped, keep the folder and check its contents.',
  innerFolder: 'You selected 我的学习. Go up one level and select the folder containing it.',
  missingProfile: 'This folder has no 我的学习/00-学习档案.md. If you downloaded a ZIP, extract it and choose the project folder inside.',
  unreadableProfile: 'Couldn’t read 我的学习/00-学习档案.md safely. Check permissions, link targets and UTF-8 encoding.',
  missingFramework: 'Profile found. Check for AGENTS.md and 协议/00_导师协议.md in a standalone project, or .steps2great.json in a Skill folder.',
  invalidMarker: 'Profile found, but .steps2great.json is unreadable or invalid. Restore the original marker or import a standalone project with its tutor instructions.',
}));

export function englishApiError(error) {
  if (error?.code === 'NOT_STG_WORKSPACE' && importHints.has(error.details?.reason)) {
    return importHints.get(error.details.reason) + ' The folder was left unchanged and was not registered.';
  }
  if (messages.has(error?.code)) return messages.get(error.code);
  const message = error?.message;
  return typeof message === 'string' && message && !/\p{Script=Han}/u.test(message)
    ? message : 'The workbench could not complete this request. Check your files and try again.';
}
