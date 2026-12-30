import Phaser from "phaser";
import {stations, type StationId} from "./stations";

const buildings = [
    {station: stations[0], x: 120, roof: 0x14566a},
    {station: stations[1], x: 360, roof: 0x9b4c32},
];

export class TownScene extends Phaser.Scene {
    private playbackProgress = 0;
    private progressBar?: Phaser.GameObjects.Rectangle;
    private playerMarker?: Phaser.GameObjects.Rectangle;

    moveToStation(id: StationId) {
        const building = buildings.find(({station}) => station.id === id);

        if (building) {
            this.playerMarker?.setX(building.x);
        }
    }

    setPlaybackProgress(fraction: number) {
        this.playbackProgress = fraction;
        this.progressBar?.setScale(fraction, 1);
    }

    constructor(private readonly onSelectStation: (id: StationId) => void) {
        super("town");
    }

    create() {
        const map = this.add.graphics();

        map.fillStyle(0x94bd87);
        map.fillRect(0, 0, 480, 144);

        map.fillStyle(0xe8d5a5);
        map.fillRect(0, 88, 480, 16);
        map.fillRect(112, 72, 16, 16);
        map.fillRect(352, 72, 16, 16);


        for (const {station, x, roof} of buildings) {
            const {name} = station;

            map.fillStyle(0x172b3a);
            map.fillRect(x - 48, 16, 96, 64);

            map.fillStyle(0xfffdf5);
            map.fillRect(x - 44, 36, 88, 40);

            map.fillStyle(roof);
            map.fillRect(x - 52, 16, 104, 20);

            map.fillStyle(0x172b3a);
            map.fillRect(x - 8, 52, 16, 24);

            this.add.text(x, 120, name, {
                fontFamily: "monospace",
                fontSize: "14px",
                color: "#172b3a",
            }).setOrigin(0.5);

            this.add
                .zone(x, 48, 104, 64)
                .setInteractive({useHandCursor: true})
                .on("pointerup", () => {
                    this.moveToStation(station.id);
                    this.onSelectStation(station.id);
                });
        }

        this.add.rectangle(320, 44, 80, 8, 0xacbdc5).setOrigin(0, 0.5);

        this.playerMarker = this.add
            .rectangle(buildings[0].x, 96, 12, 12, 0xffe184)
            .setStrokeStyle(2, 0x172b3a);

        this.progressBar = this.add
            .rectangle(320, 44, 80, 8, 0x14566a)
            .setOrigin(0, 0.5)
            .setScale(this.playbackProgress, 1);
    }
}