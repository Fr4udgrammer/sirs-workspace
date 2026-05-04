# Image DB Serving Fix - Progress
✅ 1. Edit Incident.php image_url accessor (dev URL) - DONE

- [ ] 2. Manual symlink (admin PowerShell): `mklink /D sirs-backend\public\storage sirs-backend\storage\app\public`
- [ ] 3. Start server: Add PHP to PATH or use full php.exe path, then `cd sirs-backend && php artisan serve`
- [ ] 4. Test: Submit report from mobile → verify image loads (no 404)
- [ ] 5. Complete & remove hardcoded URL (use Storage::url() post-deploy)

**Next:** Run symlink command, restart mobile app.

