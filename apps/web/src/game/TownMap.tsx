import {useEffect, useRef} from "react";
import Phaser from "phaser";
import { TownScene } from "./TownScene";
import {stations, type StationId} from "./stations";


function visitStation(id: StationId) {
    const heading = document.getElementById(id);
    if (!heading) return;

    heading.focus({preventScroll: true});
    heading.scrollIntoView({block: "start"});
}

export function TownMap() {
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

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
            scene: new TownScene(visitStation),
        });

        return () => {
            game.destroy(true);
        };
    }, []);

    return (
        <>
         <div ref={containerRef} className="town-map" aria-hidden="true" />

         <nav className="station-nav" aria-label="Town stations">
            {stations.map((station) => (
                <a key={station.id} href={`#${station.id}`}>
                    {station.name}
                </a>
            ))}
         </nav>
        </>
    );
}