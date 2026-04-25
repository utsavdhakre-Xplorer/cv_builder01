import React from "react";
import InlineToneAdjuster from "../AI components/InlineToneAdjuster.jsx";


const Summary = ({ data = {}, setData, visible, setVisible }) => {

    // summary data
    

    return (
        <div className="summary-container">
            <div className="toggle-visibility-btn">
                <h3>Profile summary</h3>
            
            <div
                className={`toggle-pill ${visible ? "on" : ""}`}
                onClick={() => setVisible(!visible)}
            >
                <div className="toggle-text-track">
                    <span className="toggle-text hide">Show</span>
                    <span className="toggle-text show">Hide</span>
                </div>

                <div className="toggle-knob" />
            </div>
            </div>
            {visible && (
                <>
                    {/* ✨ Inline Tone Adjuster */}
                    <InlineToneAdjuster
                        currentText={data.summary}
                        onApply={(rewritten) => setData({ ...data, summary: rewritten })}
                    />
                   
                    <textarea type="text"
                        placeholder="Summary"
                        value={data.summary || ""}
                        onChange={(e) => setData({ ...data, summary: e.target.value })} />
                </>
            )}

        </div>
    )
}


export default Summary;