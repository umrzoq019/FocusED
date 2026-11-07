'use client';

import { useEffect, useRef, useState } from 'react';
import { chapters, chapterAt, formatTime, videos } from './video-library.mjs';
import styles from './watch.module.css';

export default function WatchPlayer() {
    const [selected, setSelected] = useState('tour');
    const [seekRequest, setSeekRequest] = useState(null);
    const [activeChapter, setActiveChapter] = useState(0);
    const [notice, setNotice] = useState('');
    const [failed, setFailed] = useState(false);
    const player = useRef(null);
    const requestId = useRef(0);
    const video = videos[selected];

    function requestSeek(time) {
        setSelected('tour');
        setFailed(false);
        setActiveChapter(chapterAt(time));
        setSeekRequest({ time, id: ++requestId.current });
    }

    useEffect(() => {
        function readHash() {
            const hash = window.location.hash.slice(1);
            if (hash === 'launch') {
                setSelected('launch');
                setSeekRequest(null);
                setFailed(false);
                setNotice('');
                return;
            }
            const match = /^tour(?:-(\d+(?:\.\d+)?))?$/.exec(hash);
            if (!match) return;
            const time = match[1] ? Math.min(Number(match[1]), videos.tour.seconds - 1) : 0;
            setSelected('tour');
            setFailed(false);
            if (match[1]) {
                setActiveChapter(chapterAt(time));
                setSeekRequest({ time, id: ++requestId.current });
                setNotice(`Selected ${chapters[chapterAt(time)].title}. Press play to watch.`);
            } else {
                setSeekRequest(null);
                setActiveChapter(0);
                setNotice('');
            }
        }
        readHash();
        window.addEventListener('hashchange', readHash);
        return () => window.removeEventListener('hashchange', readHash);
    }, []);

    useEffect(() => {
        const element = player.current;
        if (!element || !seekRequest || selected !== 'tour') return;
        if (element.readyState >= 1) {
            element.currentTime = Math.min(seekRequest.time, element.duration - 0.1);
        } else {
            element.load();
        }
    }, [selected, seekRequest]);

    function updateLocation(hash) {
        window.history.replaceState(window.history.state, '', hash);
    }

    function chooseVideo(id) {
        if (id === selected) return;
        player.current?.pause();
        setSelected(id);
        setSeekRequest(null);
        setFailed(false);
        setNotice('');
        setActiveChapter(0);
        updateLocation(`#${id}`);
    }

    function chooseChapter(chapter) {
        requestSeek(chapter.start);
        setNotice(`Selected ${chapter.title}. Press play to watch.`);
        updateLocation(`#tour-${chapter.start}`);
        player.current?.focus({ preventScroll: true });
    }

    function applyPendingSeek(event) {
        if (selected === 'tour' && seekRequest) {
            event.currentTarget.currentTime = Math.min(seekRequest.time, event.currentTarget.duration - 0.1);
        }
    }

    return <section className={styles.library} aria-label="FocusED videos">
        <div className={styles.choices} role="group" aria-label="Choose a video">
            {Object.entries(videos).map(([id, item]) => <button
                key={id} type="button" aria-pressed={selected === id} aria-controls="focused-video"
                className={styles.choice} onClick={() => chooseVideo(id)}
            ><span>{item.shortTitle}</span><small>{item.duration}</small></button>)}
        </div>

        <div className={styles.watchLayout}>
            <div className={styles.playerColumn}>
                <div className={`${styles.screen} ${selected === 'launch' ? styles.portrait : ''}`}>
                    <video
                        key={selected} id="focused-video" ref={player} className={styles.video}
                        controls playsInline preload="none" poster={video.poster}
                        width={video.width} height={video.height} tabIndex={0}
                        aria-label={video.title} aria-describedby="video-caption-note"
                        onLoadedMetadata={applyPendingSeek}
                        onTimeUpdate={event => {
                            if (selected === 'tour') setActiveChapter(chapterAt(event.currentTarget.currentTime));
                        }}
                        onError={() => setFailed(true)}
                    >
                        <source src={video.file} type="video/mp4" />
                        <track kind="captions" src={video.captions} srcLang="en" label="English" />
                        Your browser cannot play this video. <a href={video.file}>Download the MP4</a> to watch it.
                    </video>
                </div>
                <div className={styles.videoDetails}>
                    <div className={styles.detailHeading}><h2>{video.title}</h2><span>{video.duration}</span></div>
                    <p>{video.description}</p>
                    <p className={styles.captionNote} id="video-caption-note">English narration and subtitles included. Use the player controls for volume, playback speed and full screen.</p>
                    {failed && <p className={styles.error} role="alert">The video could not load. Try the MP4 download below or reload the page.</p>}
                    <div className={styles.downloads}><a href={video.file} download>Download video <span>MP4 · {video.size}</span></a><a href={video.captions} download>English captions <span>WebVTT</span></a></div>
                </div>
                <p className={styles.status} role="status" aria-live="polite">{notice}</p>
            </div>

            <aside className={styles.chapters} aria-labelledby="chapters-title">
                <div className={styles.chapterHeader}><p className={styles.eyebrow}>The full walkthrough</p><h2 id="chapters-title">Jump to a feature</h2><p>Choose a chapter, then press play.</p></div>
                <ol className={styles.chapterList}>
                    {chapters.map((chapter, index) => <li key={chapter.start}>
                        <button type="button" onClick={() => chooseChapter(chapter)} aria-controls="focused-video"
                            aria-current={selected === 'tour' && activeChapter === index ? 'true' : undefined}
                            aria-label={`${chapter.title}, ${formatTime(chapter.start)}`}>
                            <span className={styles.chapterTime}>{formatTime(chapter.start)}</span><span>{chapter.title}</span>
                        </button>
                    </li>)}
                </ol>
            </aside>
        </div>
    </section>;
}
