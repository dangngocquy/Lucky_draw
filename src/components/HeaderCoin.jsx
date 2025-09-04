import React, { useEffect } from "react";

const HeaderCoin = ({ imgCard, setIsVisible, number }) => {


  useEffect(() => {
    setTimeout(() => {
      setIsVisible(true);
    }, 200);
  }, [imgCard, setIsVisible]);

  return (
    <header className="section-head">
      {/* <div className={`coin`}>
        <img src={imgCard} alt="coin" className={`imgCard ${isVisible ? "visible" : ""}`} width={75} height={80}></img>
      </div> */}
      <div className="coin2">
        <p style={{ color: 'rgb(213, 110, 31)', fontWeight: 700, fontSize: '1.5rem', lineHeight: '2rem' }}>{number}</p>
      </div>
    </header>

  )
};

export default HeaderCoin;
