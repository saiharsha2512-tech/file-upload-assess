import React, { useState, useEffect } from "react";

const ImageUpload = ({ onUpload }) => {
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previewUrls, setPreviewUrls] = useState([]);
  const [error, setError] = useState("");

  const MAX_SIZE = 5 * 1024 * 1024;

  // ✅ Validate file
  const validateFile = (file) => {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
    ];

    if (!allowedTypes.includes(file.type)) {
      return `${file.name} is not a valid image type`;
    }

    if (file.size > MAX_SIZE) {
      return `${file.name} is too large (${(file.size / (1024 * 1024)).toFixed(2)}MB)`;
    }

    return null;
  };

  // ✅ Compress image using Canvas API
  const compressImage = (file) => {
    return new Promise((resolve) => {
      const img = new Image();
      const reader = new FileReader();

      reader.readAsDataURL(file);

      reader.onload = (e) => {
        img.src = e.target.result;
      };

      img.onload = () => {
        const canvas = document.createElement("canvas");

        const MAX_WIDTH = 800;
        const scale = MAX_WIDTH / img.width;

        canvas.width = MAX_WIDTH;
        canvas.height = img.height * scale;

        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        canvas.toBlob(
          (blob) => {
            const compressedFile = new File([blob], file.name, {
              type: "image/jpeg",
            });
            resolve(compressedFile);
          },
          "image/jpeg",
          0.7 // compression quality
        );
      };
    });
  };

  // ✅ Handle file change
  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    let errors = [];
    let validFiles = [];
    let newPreviews = [];

    // cleanup old previews
    previewUrls.forEach((url) => URL.revokeObjectURL(url));

    for (let file of files) {
      const validationError = validateFile(file);

      if (validationError) {
        errors.push(validationError);
      } else {
        // 🔥 compress image
        const compressedFile = await compressImage(file);

        validFiles.push(compressedFile);
        newPreviews.push(URL.createObjectURL(compressedFile));
      }
    }

    if (errors.length > 0) {
      setError(errors.join(", "));
    } else {
      setError("");
    }

    setSelectedFiles(validFiles);
    setPreviewUrls(newPreviews);
  };

  // ✅ Cleanup memory
  useEffect(() => {
    return () => {
      previewUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [previewUrls]);

  // ✅ Submit
  const handleSubmit = (e) => {
    e.preventDefault();

    if (!selectedFiles.length) return;

    const formData = new FormData();

    selectedFiles.forEach((file) => {
      formData.append("images", file);
    });

    onUpload(formData);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-md mx-auto p-6 bg-white shadow-lg rounded-2xl space-y-4"
    >
      <h2 className="text-xl font-semibold text-gray-800">
        Upload Images
      </h2>

      {/* File Input */}
      <input
        type="file"
        multiple
        accept="image/*"
        onChange={handleFileChange}
        className="w-full text-sm text-gray-600 
        file:mr-4 file:py-2 file:px-4 
        file:rounded-lg file:border-0 
        file:text-sm file:font-semibold 
        file:bg-blue-50 file:text-blue-700 
        hover:file:bg-blue-100"
      />

      {/* Error */}
      {error && (
        <p className="text-red-500 text-sm">{error}</p>
      )}

      {/* Preview Grid */}
      {previewUrls.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {previewUrls.map((url, index) => (
            <div
              key={index}
              className="w-full h-24 overflow-hidden rounded-lg border"
            >
              <img
                src={url}
                alt="preview"
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>
      )}

      {/* Submit Button */}
      <button
        type="submit"
        disabled={!selectedFiles.length || error}
        className={`w-full py-2 rounded-lg font-medium transition 
        ${
          !selectedFiles.length || error
            ? "bg-gray-300 cursor-not-allowed"
            : "bg-blue-600 text-white hover:bg-blue-700"
        }`}
      >
        Upload Images
      </button>
    </form>
  );
};

export default ImageUpload;

//asdfghjk