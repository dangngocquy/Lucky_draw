import { MdOutlineHistory } from "react-icons/md";
import { useAudioPlayer } from "../hooks/useClick";

const ButtonKetqua = ({ handleOpenHistoryModal }) => {
    const playSound = useAudioPlayer();
    
    const handleClick = () => {
        handleOpenHistoryModal();
        playSound();
    };

    return (
        <div className="upload-container" onClick={handleClick}>
            <div htmlFor="upload" className="upload-button" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                <MdOutlineHistory />
                <p style={{ margin: 0 }}>Lịch sử</p>
            </div>
        </div>
    );
};

export default ButtonKetqua;