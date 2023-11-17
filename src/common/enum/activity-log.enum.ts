export enum ActivityLog {
  LIKED = 'LIKED',
  UNLIKED = 'UNLIKED',
  READ = 'READ',
  SAVED = 'SAVED',
  UNSAVED = 'UNSAVED',
  SEARCH = 'SEARCH',
  COMMENT = 'COMMENT',
  REPLIED = 'REPLIED',
  CREATE = 'CREATE POST',
  UPDATE = 'UPDATE POST',
  DELETE = 'DELETE POST',
  UPDATE_PROFILE = 'PROFILE CHANGE',
  UPDATE_PROFILE_SETTING = 'PROFILE SETTING',
  UPDATE_PASSWORD = 'PASSWORD',
  RESTORE = 'RESTORE',
}

export enum ActivityDetail {
  CREATE_POST = 'you post new article',
  UPDATE_POST = 'you updated your article',
  DELETE_POST = 'you deleted your article',
  UPDATE_PROFILE = 'you have update your profile',
  UPDATE_PROFILE_SETTING = 'you update your profile setting to <br>',
  UPDATE_PASSWORD = 'you update your password to',
}
