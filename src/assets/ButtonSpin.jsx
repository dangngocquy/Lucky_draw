import * as React from "react";
const ButtonSpin = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={178}
    height={52}
    viewBox="0 0 178 52"
    fill="none"
    {...props}
  >
    <path
      d="M2.84359 23.9956C-3.31026 13.3289 4.38803 0 16.7026 0H161.297C173.612 0 181.31 13.3289 175.156 23.9956L163.618 43.9956C160.76 48.9485 155.477 52 149.759 52H28.241C22.5229 52 17.2395 48.9485 14.3821 43.9956L2.84359 23.9956Z"
      fill="url(#paint0_linear_2215_17138)"
    />
    <defs>
      <linearGradient
        id="paint0_linear_2215_17138"
        x1={1.5}
        y1={26}
        x2={179}
        y2={26}
        gradientUnits="userSpaceOnUse"
      >
        <stop offset={0} stopColor="#FF8A00" />
        <stop offset={1} stopColor="#FFD600" />
      </linearGradient>
    </defs>
  </svg>
);
export default ButtonSpin;
