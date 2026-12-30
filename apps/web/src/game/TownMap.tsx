import {useEffect, useRef, type KeyboardEvent} from "react";
import Phaser from "phaser";
import { TownScene } from "./TownScene";
import {stations, type StationId} from "./stations";


function visitStation(id: StationId) {
    const heading = document.getElementById(id);
    if (!heading) return;

    heading.focus({preventScroll: true});
    heading.scrollIntoView({block: "start"});
}

function handleStationKey(event: KeyboardEvent<HTMLAnchorElement>, index: number) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;

    const key = event.key.toLowerCase();
    const left = key === "arrowleft" || key === "a";
    const right = key === "arrowright" || key === "d";

    if (!left && !right) return;

    event.preventDefault();

    const nextIndex = index + (left ? -1 : 1);
    const links = event.currentTarget.closest("nav")?.querySelectorAll("a");
    links?.[nextIndex]?.focus();
}

export function TownMap({progress}: {progress: number}) {
    const sceneRef = useRef<TownScene | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const scene = new TownScene(visitStation);
        sceneRef.current = scene;

        const game = new Phaser.Game({
            type: Phaser.AUTO,
            parent: container,
            width: 480,
            height: 144,
            pixelArt: true,
            scale: {
                mode: Phaser.Scale.FIT,
                autoCenter: Phaser.Scale.CENTER_BOTH,
            },
            scene,
        });

        return () => {
            sceneRef.current = null;
            game.destroy(true);
        };
    }, []);

    useEffect(() => {
        sceneRef.current?.setPlaybackProgress(progress);
    }, [progress]);

    return (
        <>
         <div ref={containerRef} className="town-map" aria-hidden="true" />

         <nav className="station-nav" aria-label="Town stations">
            {stations.map((station, index) => (
                <a
                key={station.id}
                href={`#${station.id}`}
                onFocus={() => sceneRef.current?.moveToStation(station.id)}
                onKeyDown={(event) => handleStationKey(event, index)}
                >
                {station.name}
                </a>
            ))}
            </nav>
        </>
    );
}