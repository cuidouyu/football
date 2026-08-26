// 球员位置映射
export const POSITIONS = {
  GK: '门将',
  DF: '后卫',
  MF: '中场',
  FW: '前锋',
} as const;

export type Position = keyof typeof POSITIONS;

export const POSITION_LIST = Object.entries(POSITIONS).map(([value, label]) => ({
  value,
  label,
}));

// 验证码配置
export const VERIFICATION_CODE_EXPIRY_MINUTES = 10;
export const VERIFICATION_CODE_COOLDOWN_SECONDS = 60;

// 分页默认值
export const DEFAULT_PAGE_SIZE = 12;

// 文件上传限制
export const MAX_UPLOAD_SIZE = 2 * 1024 * 1024; // 2MB
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
