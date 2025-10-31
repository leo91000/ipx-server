interface ViteTypeOptions { }

interface ImportMetaEnv {
  readonly IPX_FS_DIR: string
  readonly IPX_ALLOWED_DOMAINS: string
  readonly DEV: boolean
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
