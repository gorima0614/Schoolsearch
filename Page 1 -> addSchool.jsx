Step 1: Install Required Packages
Run these in your Next.js project:
npm install react-hook-form

Step 2: Create the Form Page
File: /pages/addSchool.jsx
import { useForm } from "react-hook-form";
import { useState } from "react";

export default function AddSchool() {
  // initialize react-hook-form
  const { register, handleSubmit, formState: { errors }, reset } = useForm();

  // state for success/error messages
  const [message, setMessage] = useState("");
  const [preview, setPreview] = useState(null);

  // when form is submitted
  const onSubmit = async (data) => {
    try {
      // prepare multipart form data
      const formData = new FormData();
      Object.keys(data).forEach((key) => {
        if (key === "image") {
          formData.append("image", data.image[0]); // first file
        } else {
          formData.append(key, data[key]);
        }
      });

      const res = await fetch("/api/addSchool", {
        method: "POST",
        body: formData,
      });

      const result = await res.json();

      if (res.ok) {
        setMessage("✅ School added successfully!");
        reset(); // reset form
        setPreview(null); // remove preview
      } else {
        setMessage("❌ Error: " + result.error);
      }
    } catch (err) {
      setMessage("❌ Something went wrong: " + err.message);
    }
  };

  // handle image preview
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPreview(URL.createObjectURL(file));
    }
  };

  return (
    <div className="max-w-xl mx-auto mt-10 p-6 border rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-4">📌 Add School</h2>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        {/* School Name */}
        <div>
          <label className="block font-medium">School Name</label>
          <input
            {...register("name", { required: "School name is required" })}
            className="border p-2 rounded w-full"
            placeholder="Enter school name"
          />
          {errors.name && <p className="text-red-500">{errors.name.message}</p>}
        </div>

        {/* Address */}
        <div>
          <label className="block font-medium">Address</label>
          <input
            {...register("address", { required: "Address is required" })}
            className="border p-2 rounded w-full"
            placeholder="Enter address"
          />
          {errors.address && <p className="text-red-500">{errors.address.message}</p>}
        </div>

        {/* City */}
        <div>
          <label className="block font-medium">City</label>
          <input
            {...register("city", { required: "City is required" })}
            className="border p-2 rounded w-full"
            placeholder="Enter city"
          />
          {errors.city && <p className="text-red-500">{errors.city.message}</p>}
        </div>

        {/* State */}
        <div>
          <label className="block font-medium">State</label>
          <input
            {...register("state", { required: "State is required" })}
            className="border p-2 rounded w-full"
            placeholder="Enter state"
          />
          {errors.state && <p className="text-red-500">{errors.state.message}</p>}
        </div>

        {/* Contact */}
        <div>
          <label className="block font-medium">Contact</label>
          <input
            type="number"
            {...register("contact", {
              required: "Contact number is required",
              minLength: { value: 10, message: "Must be at least 10 digits" },
              maxLength: { value: 15, message: "Too long" },
            })}
            className="border p-2 rounded w-full"
            placeholder="Enter contact number"
          />
          {errors.contact && <p className="text-red-500">{errors.contact.message}</p>}
        </div>

        {/* Email */}
        <div>
          <label className="block font-medium">Email</label>
          <input
            type="email"
            {...register("email_id", {
              required: "Email is required",
              pattern: { value: /^\S+@\S+$/i, message: "Invalid email address" }
            })}
            className="border p-2 rounded w-full"
            placeholder="Enter email"
          />
          {errors.email_id && <p className="text-red-500">{errors.email_id.message}</p>}
        </div>

        {/* Image Upload */}
        <div>
          <label className="block font-medium">School Image</label>
          <input
            type="file"
            accept="image/*"
            {...register("image", { required: "Image is required" })}
            className="border p-2 rounded w-full"
            onChange={handleImageChange}
          />
          {errors.image && <p className="text-red-500">{errors.image.message}</p>}

          {/* Preview */}
          {preview && <img src={preview} alt="Preview" className="mt-2 h-40 w-full object-cover rounded" />}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition"
        >
          Submit
        </button>
      </form>

      {/* Message */}
      {message && <p className="mt-4 font-semibold">{message}</p>}
    </div>
  );
}

Step 3: How It Works
1. User fills the form → Validation runs.
2. If valid → sends form data (including image) to /api/addSchool.
3. API saves info in MySQL and uploads image inside /public/schoolImages.
4. Success message displayed, form resets, and preview disappears.
