import React from "react";

const PROFICIENCY_LEVELS = ["Beginner", "Elementary", "Intermediate", "Advanced", "Expert"];

const ProficiencyBar = ({ level, onChange }) => {
  const lvlIndex = PROFICIENCY_LEVELS.indexOf(level);
  const current = lvlIndex === -1 ? 0 : lvlIndex;
  
  return (
    <div className="skill-proficiency-bar">
      {PROFICIENCY_LEVELS.map((lbl, i) => (
        <button
          key={lbl}
          type="button"
          title={lbl}
          className={`prof-dot ${i <= current ? "filled" : ""}`}
          onClick={() => onChange(lbl)}
          style={{ backgroundColor: i <= current ? "#3b82f6" : "#e2e8f0" }}
        />
      ))}
      <span className="prof-label">{level || "Beginner"}</span>
    </div>
  );
};

const Skills = ({ data, setData, visible, setVisible }) => {
  const addSkill = () => {
    setData([...data, { skill: "", proficiency: "Intermediate" }]);
  };

  const removeSkill = (index) => {
    if (data.length <= 1) return;
    const updated = [...data];
    updated.splice(index, 1);
    setData(updated);
  };

  const updateSkill = (index, field, value) => {
    const updated = [...data];
    updated[index] = { ...updated[index], [field]: value };
    setData(updated);
  };

  return (
    <div className="skills-container">
      <div className="toggle-visibility-btn">
        <h3>Skills</h3>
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
          {data.map((skillObj, index) => (
            <div key={index} className="skill-entry">
              <div className="skill-container-input">
                <input
                  type="text"
                  placeholder="Add a skill (e.g. React, Python)"
                  value={skillObj.skill || ""}
                  onChange={(e) => updateSkill(index, "skill", e.target.value)}
                />
                <div className="skills-container-btns">
                  {index === data.length - 1 ? (
                    <button onClick={addSkill}>+</button>
                  ) : (
                    <button onClick={() => removeSkill(index)}>−</button>
                  )}
                </div>
              </div>
              {skillObj.skill?.trim() && (
                <ProficiencyBar
                  level={skillObj.proficiency || "Intermediate"}
                  onChange={(lvl) => updateSkill(index, "proficiency", lvl)}
                />
              )}
            </div>
          ))}
        </>
      )}
    </div>
  );
};

export default Skills;