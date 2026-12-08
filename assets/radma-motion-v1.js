/* RADMA motion layer: hero shutter intro, project showreel and stats strip.
   Plain JS on top of the built React app; delete this file's <script> tag to turn it all off. */
(function () {
    'use strict';

    var VIDEO = '/assets/media/hero-loop-v1.mp4';
    var POSTER = '/assets/media/hero-poster-v1.jpg';
    var SHOT_SECONDS = 2.1; // hold + shutter transition, as rendered
    var FOUNDED = 2012;

    var TEXT = {
        ar: {
            shots: ['بوابتان رولينج شتر', 'بوابة أوفرهيد مسطح 9006', 'بوابة رولينج شتر رمادي',
                'بوابة أوفرهيد ميكروويف أبيض', 'بوابة رولينج شتر خشبي', 'بوابة أوفرهيد بسطح رملي'],
            video: 'لقطات من مشاريع ردما',
            stats: ['عامًا منذ تأسيسنا في 2012', 'علامة عمانية بإدارة عمانية', 'سنوات ضمان على الشرائح ضد التآكل والصدأ']
        },
        en: {
            shots: ['Two Rolling Shutters', 'Flat Overhead Door 9006', 'Grey Rolling Shutter',
                'White Microwave Overhead Door', 'Wooden Rolling Shutter', 'Sand Surface Overhead Door'],
            video: 'Radma project highlights',
            stats: ['years since we started in 2012', 'Omani brand, Omani management', 'year slat warranty against corrosion and rust']
        }
    };

    var STATS = [
        { value: new Date().getFullYear() - FOUNDED, suffix: '' },
        { value: 100, suffix: '%' },
        { value: 5, suffix: '' }
    ];

    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var saveData = !!(navigator.connection && navigator.connection.saveData);
    var introPlayed = false;

    function language() {
        var title = document.querySelector('#home h1');
        return title && !/[؀-ۿ]/.test(title.textContent) ? 'en' : 'ar';
    }

    function el(tag, className) {
        var node = document.createElement(tag);
        if (className) { node.className = className; }
        return node;
    }

    function setText(node, text) {
        // only write on change, so the MutationObserver below does not loop
        if (node && node.textContent !== text) { node.textContent = text; }
    }

    function buildShowcase(hero) {
        var figure = el('figure', 'rm-showcase');
        var video = el('video');
        video.muted = true;
        video.defaultMuted = true;
        video.loop = true;
        video.playsInline = true;
        video.setAttribute('muted', '');
        video.setAttribute('playsinline', '');
        video.preload = 'none';
        video.poster = POSTER;

        var caption = el('figcaption', 'rm-caption');
        figure.appendChild(video);
        figure.appendChild(caption);
        hero.appendChild(figure);
        hero.classList.add('rm-hero');

        video.addEventListener('timeupdate', function () {
            var index = Math.floor((video.currentTime + 0.3) / SHOT_SECONDS) % 6;
            figure.dataset.shot = String(index);
            setText(caption, TEXT[language()].shots[index]);
        });

        // reduced motion or data saver: keep the poster photo only
        if (reduceMotion || saveData) { return; }

        video.src = VIDEO;
        new IntersectionObserver(function (entries) {
            if (entries[0].isIntersecting) {
                var playing = video.play();
                if (playing) { playing.catch(function () {}); }
            } else {
                video.pause();
            }
        }, { threshold: 0.15 }).observe(figure);
    }

    function playIntro(hero) {
        if (introPlayed || reduceMotion) { return; }
        introPlayed = true;
        var curtain = el('div', 'rm-curtain');
        curtain.setAttribute('aria-hidden', 'true');
        hero.appendChild(curtain);
        hero.classList.add('rm-intro');
        var done = function () { curtain.remove(); };
        curtain.addEventListener('animationend', done);
        setTimeout(done, 2500);
        setTimeout(function () { hero.classList.remove('rm-intro'); }, 2200);
    }

    function countUp(node, target, suffix) {
        if (reduceMotion) { node.textContent = target + suffix; return; }
        var start = null;
        function step(now) {
            if (start === null) { start = now; }
            var k = Math.min((now - start) / 1100, 1);
            node.textContent = Math.round(target * (1 - Math.pow(1 - k, 3))) + suffix;
            if (k < 1) { requestAnimationFrame(step); }
        }
        requestAnimationFrame(step);
    }

    function buildStats(home, before) {
        var strip = el('div', 'rm-stats');
        STATS.forEach(function (stat) {
            var item = el('div', 'rm-stat');
            var number = el('strong');
            number.textContent = stat.value + stat.suffix;
            item.appendChild(number);
            item.appendChild(el('span'));
            strip.appendChild(item);
        });
        home.insertBefore(strip, before);

        var observer = new IntersectionObserver(function (entries) {
            if (!entries[0].isIntersecting) { return; }
            observer.disconnect();
            strip.classList.add('rm-visible');
            strip.querySelectorAll('strong').forEach(function (node, i) {
                countUp(node, STATS[i].value, STATS[i].suffix);
            });
        }, { threshold: 0.4 });
        observer.observe(strip);
    }

    function localize(home) {
        var text = TEXT[language()];
        home.querySelectorAll('.rm-stat span').forEach(function (node, i) { setText(node, text.stats[i]); });
        var figure = home.querySelector('.rm-showcase');
        if (figure) {
            figure.querySelector('video').setAttribute('aria-label', text.video);
            setText(figure.querySelector('figcaption'), text.shots[Number(figure.dataset.shot || 0)]);
        }
    }

    function mount() {
        var home = document.getElementById('home');
        if (!home || !home.firstElementChild) { return; }
        var hero = home.firstElementChild;
        if (!hero.querySelector('.rm-showcase')) {
            buildShowcase(hero);
            playIntro(hero);
        }
        var about = document.getElementById('about-us');
        if (about && !home.querySelector('.rm-stats')) { buildStats(home, about); }
        localize(home);
    }

    var root = document.getElementById('root') || document.body;
    new MutationObserver(mount).observe(root, { childList: true, subtree: true, characterData: true });
    mount();
})();
