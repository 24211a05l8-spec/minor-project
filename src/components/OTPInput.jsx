import React, { useState, useRef, useEffect } from 'react';

const OTPInput = ({ length = 6, onComplete }) => {
    const [otp, setOtp] = useState(new Array(length).fill(""));
    const inputRefs = useRef([]);

    const handleChange = (element, index) => {
        if (isNaN(element.value)) return false;

        setOtp([...otp.map((d, idx) => (idx === index ? element.value : d))]);

        // Focus next
        if (element.value !== "" && index < length - 1) {
            inputRefs.current[index + 1].focus();
        }
    };

    const handleKeyDown = (e, index) => {
        if (e.key === "Backspace" && !otp[index] && index > 0) {
            inputRefs.current[index - 1].focus();
        }
    };

    useEffect(() => {
        if (otp.join("").length === length) {
            onComplete(otp.join(""));
        }
    }, [otp]);

    return (
        <div className="flex gap-2 justify-center">
            {otp.map((data, index) => {
                return (
                    <input
                        key={index}
                        type="text"
                        maxLength="1"
                        ref={(el) => (inputRefs.current[index] = el)}
                        value={data}
                        onChange={(e) => handleChange(e.target, index)}
                        onKeyDown={(e) => handleKeyDown(e, index)}
                        className={`w-12 h-[52px] rounded-lg text-center font-bold text-xl transition-all duration-200 outline-none
                            ${data 
                                ? 'bg-[#00FFB2] text-[#0a1a14] border-[#00FFB2] shadow-[0_0_15px_rgba(0,255,178,0.25)]' 
                                : 'bg-white/5 border-[rgba(0,255,180,0.15)] text-[#e0fff5] focus:border-[#00FFB2] focus:shadow-[0_0_12px_rgba(0,255,178,0.2)]'
                            } border`}
                    />
                );
            })}
        </div>
    );
};

export default OTPInput;
