# Rentora Error Fix TODO

## Approved Plan Steps (User Approved: Yes) - MOST COMPLETE ✅

### 1. Update app.js ✅ DONE
- Added getAuth(), getDB(), getStorage().

### 2. Update All HTML Files ✅ DONE
- Removed duplicate configs, added app.js script, RentoraApp.get* everywhere.

### 3. Fix home.html Specifics ✅ DONE
- Added auth null-checks saveHouse/removeFavorite.
- Guarded openLightbox (Array.isArray).
- Strict date regex validation.

### 4. Fix landlord.html Specifics ✅ DONE 
- Fixed checkbox/input IDs + update logic (no redeclare errors now).
- Guarded arrayUnion + storage refs → RentoraApp.getStorage().

### 5. Add Cleanup to Chat Files ⏳ NEXT
- window.onbeforeunload for unsubscribes.

### 6. General Sanitization ⏳ NEXT
- Basic textContent escaping.

### 7. Final TODO + Test ✅ [PENDING]

### Testing Instructions
- `start index.html` in browser.
- Signup → toggle favorites (no crash).
- Landlord: upload/edit house (no redeclare).
- Chats: verify no leaks.
- Console: clean (F12).

**Next: Chat cleanup.**

