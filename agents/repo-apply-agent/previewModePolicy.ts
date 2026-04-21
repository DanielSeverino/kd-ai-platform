export function shouldForcePreview(targetPath: string): boolean {
  const p = targetPath.replace(/\\/g, '/').toLowerCase();

  return (
    p.endsWith('/router.go') ||
    p.endsWith('/main.go') ||
    p.endsWith('/config.go') ||
    p.endsWith('/handlers.go') ||
    p.includes('/templates/')
  );
}
