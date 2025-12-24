import React from "react";
import parse from "html-react-parser";

const FeaturesList = () => {
  const featureList = [
    {
      title: "Accelerate your Workflow",
      text: "Rapid retrieval of information across <br /> multiple data sources",
    },
    {
      title: "Streamline Analysis",
      text: "Synthesizing data to inform decisions:<br /> design comparisons, key takeaways, &<br /> recommendations in one detailed view",
    },
    {
      title: "Enrich your Perspective",
      text: "Uncover specialized, but relevant<br /> information to improve project<br />outcomes",
    },
  ];
  return (
    <div className="px-20 py-20">
      <div className="flex flex-col md:flex-row items-start justify-between gap-6">
        {featureList.map((feature, index) => (
          <div key={index} className="space-y-2">
            <h1 className="text-[14px] md:text-[20px] xl:text-[32px] text-center font-medium text-white text-nowrap">
              {feature.title}
            </h1>
            <p className="text-[8px] md:text-[14px] xl:text-[20px] text-center text-[#99A1AF]">
              {parse(feature.text)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FeaturesList;
