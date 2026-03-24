import React from "react";
import ImageUpload from "../components/imageupload";

const CreatePost = () => {
  const handleUpload = (formData) => {
    console.log("Uploaded Images:");

    for (let pair of formData.entries()) {
      console.log(pair[0], pair[1]);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <ImageUpload onUpload={handleUpload} />
    </div>
  );
};

export default CreatePost;