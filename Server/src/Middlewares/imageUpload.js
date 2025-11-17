// utils/imageUploader.js
import multer from "multer";
import cloudinary from "cloudinary";
import streamifier from "streamifier";

const v2 = cloudinary.v2;
// ✅ Configure Cloudinary


v2.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'naamfarzi',
  api_key: process.env.CLOUDINARY_API_KEY || '353244651391141',
  api_secret: process.env.CLOUDINARY_API_SECRET || 'wiBFiTsojqDLq2vdC2z_7MN541c'
});


// ✅ Multer setup (in-memory)
const upload = multer({ storage: multer.memoryStorage() });

// ✅ Single function to handle uploads (from Express route)
const uploadImages = async (files) => {
  if (!Array.isArray(files) || files.length === 0) {
    throw new Error("No files provided for upload");
  }

  const uploadOnCloudinary = (buffer) => {
    console.log("cloud_name:", process.env.CLOUDINARY_CLOUD_NAME,
                "api_key:", process.env.CLOUDINARY_API_KEY,
                "api_secret:", process.env.CLOUDINARY_API_SECRET
              );
              
    return new Promise((resolve, reject) => {
      const stream = v2.uploader.upload_stream(
        { resource_type: "image" },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      streamifier.createReadStream(buffer).pipe(stream);
    });
  };

  try {
    const validFiles = files.filter(file => file && file.buffer);
    if (validFiles.length === 0) {
      throw new Error("No valid files provided for upload");
    }
    const results = await Promise.all(validFiles.map(file => uploadOnCloudinary(file.buffer)));
    return results;
  } catch (err) {
    console.error("Error uploading images:", err);
    throw new Error(err.message);
};
};


export { upload, uploadImages };
