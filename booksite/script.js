/* ##############################################################################
   PAGE TURNING: no library needed. CSS does the 3D flip, JS just toggles a class.
   ############################################################################## */
const book   = document.getElementById('book');
const leaves = [...document.querySelectorAll('.leaf')];
let current  = 0;                       // how many leaves have been turned so far

/* ----- stack order: unturned leaves stack on the right (first on top),
         turned leaves stack on the left (last turned on top) ----- */
let restackTimer = null;
function restack(){
  leaves.forEach((leaf, i) => {
    leaf.style.zIndex = leaf.classList.contains('flipped') ? 100 + i : leaves.length - i;
  });
}
restack();

/* the leaf that is moving stays on top of everything until it lands, then
   restack() puts every leaf back in its correct order (this fixes the
   "To be continued" page showing through the cover) */
function flip(leaf, turned){
  leaf.style.zIndex = 500;
  leaf.classList.toggle('flipped', turned);
  clearTimeout(restackTimer);
  restackTimer = setTimeout(restack, 950);   // a bit longer than the 0.9s CSS transition
}

/* play a video only while its page is visible */
function playWhenReady(v){
  if (v.readyState >= 3) v.play().catch(()=>{});
  else v.addEventListener('canplay', () => v.play().catch(()=>{}), { once:true });
}
function syncVideos(){
  leaves.forEach((leaf, i) => {
    leaf.querySelectorAll('.front video').forEach(v => (i === current)     ? playWhenReady(v) : v.pause());
    leaf.querySelectorAll('.back video').forEach(v  => (i === current - 1) ? playWhenReady(v) : v.pause());
  });
}

function updateBook(){
  book.classList.toggle('closed', current === 0);              // cover only: centre it
  book.classList.toggle('end', current === leaves.length);     // last page turned
  syncVideos();                                                // start/stop videos for the visible pages
}
updateBook();

function next(){
  if (current >= leaves.length) return;
  flip(leaves[current], true);
  current++; updateBook();
}
function prev(){
  if (current <= 0) return;
  current--;
  flip(leaves[current], false);
  updateBook();
}

/* ----- controls: click right half = next, left half = back, plus arrow keys ----- */
document.addEventListener('click', e => {
  if (e.target.id === 'musicBtn') return;
  (e.clientX > innerWidth / 2) ? next() : prev();
});
document.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') next();
  if (e.key === 'ArrowLeft')  prev();
});

/* ##############################################################################
   MUSIC: <audio> element + a button. Needs a click first (browser rule).
   ############################################################################## */
const song = document.getElementById('song');
const btn  = document.getElementById('musicBtn');

/* the button text follows what the audio is REALLY doing, so it can never get out of sync */
song.addEventListener('play',  () => btn.textContent = '❚❚ pause music');
song.addEventListener('pause', () => btn.textContent = '♪ play music');

btn.addEventListener('click', e => {
  e.stopPropagation();                        // don't let this click turn a page
  if (song.paused) song.play().catch(err => { btn.textContent = '⚠ ' + err.name; console.error(err); });
  else             song.pause();
});


