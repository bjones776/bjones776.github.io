// ---------- New post page (owner only) ----------
// Logs in with your Supabase account, uploads photos/videos, saves the post.

(function () {
  const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  const $ = id => document.getElementById(id);
  const loginForm = $('login-form'), postForm = $('post-form');
  const MAX_VIDEO = 50 * 1024 * 1024;
  const MAX_PHOTO_SIDE = 1600;

  async function refresh() {
    const { data } = await db.auth.getSession();
    loginForm.hidden = Boolean(data.session);
    postForm.hidden = !data.session;
  }

  loginForm.addEventListener('submit', async e => {
    e.preventDefault();
    $('login-status').textContent = 'logging in...';
    const { error } = await db.auth.signInWithPassword({ email: $('login-email').value, password: $('login-password').value });
    $('login-status').textContent = error ? 'error: ' + error.message : '';
    refresh();
  });

  $('logout').addEventListener('click', async () => { await db.auth.signOut(); refresh(); });

  // Shrinks a photo to 1600px on its longest side and re-saves it as JPEG.
  // Re-saving also drops hidden data like the GPS location of the photo.
  async function shrinkPhoto(file) {
    if (file.type === 'image/gif') return file;            // keep GIFs animated
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const scale = Math.min(1, MAX_PHOTO_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.85));
  }

  async function upload(blob, ext) {
    const path = `${new Date().toISOString().slice(0, 10)}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await db.storage.from(MEDIA_BUCKET).upload(path, blob, { contentType: blob.type });
    if (error) throw new Error(error.message);
    return db.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;
  }

  // little previews of the chosen photos
  $('images').addEventListener('change', () => {
    const box = $('image-previews');
    box.innerHTML = '';
    [...$('images').files].forEach(f => {
      const img = document.createElement('img');
      img.src = URL.createObjectURL(f);
      box.appendChild(img);
    });
  });

  postForm.addEventListener('submit', async e => {
    e.preventDefault();
    const status = $('post-status');
    const publish = $('publish');
    const photos = [...$('images').files];
    const videoFile = $('video-file').files[0];
    const post = {
      title: $('title').value.trim() || null,
      body: $('body').value.trim() || null,
      video: $('video-url').value.trim() || null,
      link_url: $('link-url').value.trim() || null,
      link_title: $('link-title').value.trim() || null,
      link_note: $('link-note').value.trim() || null,
      images: [],
    };
    if (!post.title && !post.body && !photos.length && !videoFile && !post.video && !post.link_url) {
      status.textContent = 'nothing to post yet.';
      return;
    }
    if (videoFile && videoFile.size > MAX_VIDEO) {
      status.textContent = 'that video is over 50 MB. Upload it to YouTube and paste the link instead.';
      return;
    }

    publish.disabled = true;
    try {
      for (let i = 0; i < photos.length; i++) {
        status.textContent = `uploading photo ${i + 1} of ${photos.length}...`;
        const small = await shrinkPhoto(photos[i]);
        post.images.push(await upload(small, small.type === 'image/gif' ? 'gif' : 'jpg'));
      }
      if (videoFile) {
        status.textContent = 'uploading video... (this can take a minute)';
        const ext = (videoFile.name.split('.').pop() || 'mp4').toLowerCase();
        post.video = await upload(videoFile, ext);
      }
      status.textContent = 'saving post...';
      const { error } = await db.from('posts').insert(post);
      if (error) throw new Error(error.message);
      status.textContent = 'posted! taking you to the feed...';
      setTimeout(() => { location.href = 'home.html'; }, 800);
    } catch (err) {
      status.textContent = 'error: ' + err.message;
      publish.disabled = false;
    }
  });

  refresh();
})();
