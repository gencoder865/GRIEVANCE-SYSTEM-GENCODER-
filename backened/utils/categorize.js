const categorize = (text) => {
    const input = text.toLowerCase();
    if (input.includes("water") || input.includes("leak") || input.includes("pipe")) return "Water Supply";
    if (input.includes("electricity") || input.includes("light") || input.includes("power")) return "Electricity";
    if (input.includes("road") || input.includes("pothole") || input.includes("traffic")) return "Road & Transport";
    if (input.includes("trash") || input.includes("garbage") || input.includes("waste")) return "Sanitation";
    if (input.includes("noise") || input.includes("pollution")) return "Environment";
    if (input.includes("school") || input.includes("education")) return "Education";
    if (input.includes("hospital") || input.includes("health") || input.includes("clinic")) return "Health";
    return "General Administration";
};

module.exports = categorize;
