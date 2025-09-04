import { useEffect, useRef } from 'react';
import Pick from '../assets/pick.mp3';

export const useAudioPlayer = () => {
    const audioRef = useRef(null);

    useEffect(() => {
        audioRef.current = new Audio(Pick);
        audioRef.current.preload = 'auto';

        return () => {
            if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current = null;
            }
        };
    }, []);

    const play = () => {
        if (audioRef.current) {
            audioRef.current.currentTime = 0;
            audioRef.current.play();
        }
    };

    return play;
};