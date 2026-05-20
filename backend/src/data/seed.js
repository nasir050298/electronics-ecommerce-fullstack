import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import User from "../models/User.js";
import Category from "../models/Category.js";
import Product from "../models/Product.js";
import Banner from "../models/Banner.js";
import Order from "../models/Order.js";
import ContactMessage from "../models/ContactMessage.js";
import Brand from "../models/Brand.js";
import Coupon from "../models/Coupon.js";

const connect = async () =>
  mongoose.connect(
    process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/electrohub_ecommerce",
  );

const makeSlug = (text) =>
  text
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const images = {
  ebike:
    "https://images.unsplash.com/photo-1571068316344-75bc76f77890?auto=format&fit=crop&w=1000&q=80",
  phone:
    "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1000&q=80",
  tablet:
    "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=1000&q=80",
  laptop:
    "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=1000&q=80",
  pc: "https://images.unsplash.com/photo-1587202372634-32705e3bf49c?auto=format&fit=crop&w=1000&q=80",
  audio:
    "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=80",
  accessory:
    "https://images.unsplash.com/photo-1612815154858-60aa4c59eaa6?auto=format&fit=crop&w=1000&q=80",
};

const run = async () => {
  await connect();

  await Promise.all([
    User.deleteMany(),
    Category.deleteMany(),
    Product.deleteMany(),
    Banner.deleteMany(),
    Order.deleteMany(),
    ContactMessage.deleteMany(),
    Brand.deleteMany(),
    Coupon.deleteMany(),
  ]);

  const admin = await User.create({
    name: "Admin",
    email: process.env.ADMIN_EMAIL || "admin@electrohub.com",
    password: process.env.ADMIN_PASSWORD || "Admin@12345",
    role: "admin",
    phone: "+8801700000000",
  });

  const customer = await User.create({
    name: "Demo Customer",
    email: "customer@electrohub.com",
    password: "Customer@12345",
    role: "customer",
    phone: "+8801711111111",
    addresses: [
      {
        label: "Home",
        address: "House 12, Road 4",
        city: "Dhaka",
        area: "Dhanmondi",
      },
    ],
  });

  await Brand.insertMany(
    [
      "VoltRide",
      "Samsung",
      "Apple",
      "Lenovo",
      "ASUS",
      "ElectroBuild",
      "SoundMax",
      "PowerCore",
      "HP",
      "Dell",
    ].map((name) => ({
      name,
      slug: makeSlug(name),
      logo: "",
      description: `${name} electronics and accessories`,
      isActive: true,
    })),
  );

  await Coupon.insertMany([
    {
      code: "WELCOME10",
      type: "percentage",
      value: 10,
      minOrderAmount: 200,
      maxDiscount: 120,
      isActive: true,
    },
    {
      code: "FAST50",
      type: "fixed",
      value: 50,
      minOrderAmount: 500,
      isActive: true,
    },
  ]);

  const categories = await Category.insertMany([
    {
      name: "E-Bike",
      slug: makeSlug("E-Bike"),
      description: "Electric bikes and mobility solutions",
      image: images.ebike,
      displayOrder: 1,
      isActive: true,
    },
    {
      name: "Mobile & Tablet",
      slug: makeSlug("Mobile & Tablet"),
      description: "Smartphones, tablets, and mobile devices",
      image: images.phone,
      displayOrder: 2,
      isActive: true,
    },
    {
      name: "Laptop",
      slug: makeSlug("Laptop"),
      description: "Business, gaming, and student laptops",
      image: images.laptop,
      displayOrder: 3,
      isActive: true,
    },
    {
      name: "PC & Components",
      slug: makeSlug("PC & Components"),
      description: "Desktop PCs, monitors, and computer components",
      image: images.pc,
      displayOrder: 4,
      isActive: true,
    },
    {
      name: "Audio & Accessories",
      slug: makeSlug("Audio & Accessories"),
      description: "Headphones, speakers, chargers, and gadgets",
      image: images.audio,
      displayOrder: 5,
      isActive: true,
    },
  ]);

  const cat = (name) => categories.find((c) => c.name === name)._id;

  const mkReviews = () => [
    {
      user: customer._id,
      name: customer.name,
      rating: 5,
      comment: "Excellent product quality and fast delivery.",
    },
  ];

  await Product.insertMany([
    {
      name: "VoltRide X1 Electric E-Bike",
      slug: makeSlug("VoltRide X1 Electric E-Bike"),
      brand: "VoltRide",
      model: "X1",
      category: cat("E-Bike"),
      price: 1299,
      discountPrice: 1199,
      stock: 12,
      images: [images.ebike],
      isFeatured: true,
      isActive: true,
      shortDescription: "Long-range electric bike for daily commuting.",
      description:
        "A premium electric e-bike with strong battery life, stable frame, hydraulic disc brakes, and smart LCD display.",
      specifications: [
        { label: "Motor", value: "500W" },
        { label: "Battery", value: "48V 15Ah" },
        { label: "Range", value: "60 km" },
        { label: "Max Speed", value: "35 km/h" },
      ],
      datasheetUrl: "https://example.com/voltride-x1-datasheet.pdf",
      rating: 5,
      reviewCount: 1,
      reviews: mkReviews(),
    },
    {
      name: "Galaxy Pro Max Smartphone",
      slug: makeSlug("Galaxy Pro Max Smartphone"),
      brand: "Samsung",
      model: "Pro Max",
      category: cat("Mobile & Tablet"),
      price: 899,
      discountPrice: 849,
      stock: 25,
      images: [images.phone],
      isFeatured: true,
      isActive: true,
      shortDescription: "Flagship smartphone with AMOLED display.",
      description:
        "A powerful smartphone with high-refresh display, professional camera system, large battery, and premium design.",
      specifications: [
        { label: "Display", value: "6.7 inch AMOLED" },
        { label: "RAM", value: "12GB" },
        { label: "Storage", value: "256GB" },
        { label: "Camera", value: "108MP" },
      ],
      rating: 5,
      reviewCount: 1,
      reviews: mkReviews(),
    },
    {
      name: "iTab Air 11 Tablet",
      slug: makeSlug("iTab Air 11 Tablet"),
      brand: "Apple",
      model: "Air 11",
      category: cat("Mobile & Tablet"),
      price: 699,
      stock: 18,
      images: [images.tablet],
      isFeatured: false,
      isActive: true,
      shortDescription: "Slim tablet for productivity and entertainment.",
      description:
        "Lightweight tablet with high-resolution display, strong processor, long battery life, and stylus support.",
      specifications: [
        { label: "Display", value: "11 inch Retina" },
        { label: "Storage", value: "128GB" },
        { label: "Battery", value: "10 hours" },
      ],
    },
    {
      name: "ThinkBook Ultra 14 Laptop",
      slug: makeSlug("ThinkBook Ultra 14 Laptop"),
      brand: "Lenovo",
      model: "Ultra 14",
      category: cat("Laptop"),
      price: 1099,
      discountPrice: 999,
      stock: 10,
      images: [images.laptop],
      isFeatured: true,
      isActive: true,
      shortDescription: "Professional laptop for work and study.",
      description:
        "A reliable business laptop with fast processor, portable build, backlit keyboard, and durable battery life.",
      specifications: [
        { label: "CPU", value: "Intel Core i7" },
        { label: "RAM", value: "16GB" },
        { label: "Storage", value: "512GB SSD" },
        { label: "Display", value: "14 inch FHD" },
      ],
    },
    {
      name: "ROG Blaze Gaming Laptop",
      slug: makeSlug("ROG Blaze Gaming Laptop"),
      brand: "ASUS",
      model: "Blaze",
      category: cat("Laptop"),
      price: 1599,
      stock: 8,
      images: [
        "https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=1000&q=80",
      ],
      isFeatured: true,
      isActive: true,
      shortDescription: "High-performance gaming laptop.",
      description:
        "Gaming laptop with dedicated GPU, fast refresh display, RGB keyboard, and thermal cooling system.",
      specifications: [
        { label: "CPU", value: "Ryzen 7" },
        { label: "GPU", value: "RTX 4060" },
        { label: "RAM", value: "16GB" },
        { label: "Storage", value: "1TB SSD" },
      ],
    },
    {
      name: "Creator Desktop PC",
      slug: makeSlug("Creator Desktop PC"),
      brand: "ElectroBuild",
      model: "Creator 700",
      category: cat("PC & Components"),
      price: 1399,
      stock: 7,
      images: [images.pc],
      isFeatured: true,
      isActive: true,
      shortDescription: "Powerful desktop PC for creators.",
      description:
        "Desktop system built for editing, streaming, gaming, and professional work with upgrade-ready components.",
      specifications: [
        { label: "CPU", value: "Intel Core i7" },
        { label: "GPU", value: "RTX 4070" },
        { label: "RAM", value: "32GB" },
        { label: "Storage", value: "1TB NVMe" },
      ],
    },
    {
      name: "Studio Wireless Headphones",
      slug: makeSlug("Studio Wireless Headphones"),
      brand: "SoundMax",
      model: "Studio Pro",
      category: cat("Audio & Accessories"),
      price: 199,
      discountPrice: 159,
      stock: 40,
      images: [images.audio],
      isFeatured: false,
      isActive: true,
      shortDescription: "Noise-cancelling wireless headphones.",
      description:
        "Premium wireless headphones with active noise cancellation, deep bass, and comfortable ear cushions.",
      specifications: [
        { label: "Battery", value: "40 hours" },
        { label: "Connectivity", value: "Bluetooth 5.3" },
        { label: "ANC", value: "Yes" },
      ],
    },
    {
      name: "65W GaN Fast Charger",
      slug: makeSlug("65W GaN Fast Charger"),
      brand: "PowerCore",
      model: "GaN 65",
      category: cat("Audio & Accessories"),
      price: 49,
      stock: 80,
      images: [images.accessory],
      isFeatured: false,
      isActive: true,
      shortDescription: "Compact fast charger for laptop and mobile.",
      description:
        "Universal fast charger with USB-C power delivery, compact design, and smart protection.",
      specifications: [
        { label: "Power", value: "65W" },
        { label: "Ports", value: "2 USB-C + 1 USB-A" },
        { label: "Protection", value: "Overheat and surge protection" },
      ],
    },
  ]);

  await Banner.create({
    title: "Upgrade Your Digital Lifestyle",
    subtitle:
      "Shop trusted electronics including e-bikes, mobile phones, tablets, laptops, PCs, and smart accessories.",
    image:
      "https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&w=1400&q=80",
    buttonText: "Shop Now",
    buttonLink: "/shop",
    isActive: true,
    displayOrder: 1,
  });

  console.log("Seed completed successfully");
  console.log(
    `Admin: ${admin.email} / ${process.env.ADMIN_PASSWORD || "Admin@12345"}`,
  );
  console.log("Customer: customer@electrohub.com / Customer@12345");
  console.log("Coupons: WELCOME10, FAST50");

  await mongoose.disconnect();
  process.exit(0);
};

run().catch(async (err) => {
  console.error(err);
  await mongoose.disconnect();
  process.exit(1);
});
