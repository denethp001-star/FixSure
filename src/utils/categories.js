// ===============================
// SERVICE CATEGORIES SYSTEM
// ===============================

export const SERVICE_CATEGORIES = [
  {
    id: "home_services",
    name: "Home Services",
    subCategories: [
      "Electrician",
      "Plumber",
      "Welder",
      "AC Repair",
      "Painter",
      "Carpenter",
      "Technician",
      "Appliance Repair",
      "General Maintenance",
    ],
  },
  {
    id: "engineering",
    name: "Engineering Services",
    subCategories: [
      "Electrical Engineer",
      "Automation Engineer",
      "PLC Programmer",
      "SCADA Engineer",
      "Mechanical Engineer",
      "Civil Engineer",
      "QS Engineer",
      "Software Engineer",
      "IoT Engineer",
    ],
  },
];

// ===============================
// GET ALL CATEGORY NAMES
// ===============================
export const getAllCategoryNames = () => {
  return SERVICE_CATEGORIES.map((cat) => cat.name);
};

// ===============================
// GET SUBCATEGORIES BY CATEGORY
// ===============================
export const getSubCategories = (categoryName) => {
  const category = SERVICE_CATEGORIES.find(
    (cat) => cat.name === categoryName
  );

  return category ? category.subCategories : [];
};

// ===============================
// CHECK VALID CATEGORY
// ===============================
export const isValidCategory = (categoryName) => {
  return SERVICE_CATEGORIES.some((cat) => cat.name === categoryName);
};

// ===============================
// CHECK VALID SUBCATEGORY
// ===============================
export const isValidSubCategory = (categoryName, subCategory) => {
  const category = SERVICE_CATEGORIES.find(
    (cat) => cat.name === categoryName
  );

  if (!category) return false;

  return category.subCategories.includes(subCategory);
};