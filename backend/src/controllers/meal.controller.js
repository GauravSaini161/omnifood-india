const { Meal, Category } = require('../models');
const { success, error } = require('../utils/apiResponse');

const SORT_MAP = {
  price_asc:    { price: 1 },
  price_desc:   { price: -1 },
  rating_desc:  { rating: -1 },
  newest:       { createdAt: -1 },
};

exports.getMeals = async (req, res, next) => {
  try {
    const { category, search, vegan, glutenFree, sort, page = 1, limit = 12 } = req.query;
    const filter = { isAvailable: true };
    if (category) filter.category = category;
    if (vegan === 'true') filter.isVegan = true;
    if (glutenFree === 'true') filter.isGlutenFree = true;
    if (search) filter.$text = { $search: search };
    const sortObj = SORT_MAP[sort] || { createdAt: -1 };
    const skip = (page - 1) * limit;
    const [meals, total] = await Promise.all([
      Meal.find(filter).populate('category', 'name slug icon').skip(skip).limit(+limit).sort(sortObj),
      Meal.countDocuments(filter),
    ]);
    success(res, { meals, total, page: +page, pages: Math.ceil(total / limit) });
  } catch (err) { next(err); }
};

exports.getMeal = async (req, res, next) => {
  try {
    const meal = await Meal.findById(req.params.id).populate('category');
    if (!meal) return error(res, 'Meal not found', 404);
    success(res, { meal });
  } catch (err) { next(err); }
};

exports.createMeal = async (req, res, next) => {
  try {
    const meal = await Meal.create(req.body);
    success(res, { meal }, 'Meal created', 201);
  } catch (err) { next(err); }
};

exports.updateMeal = async (req, res, next) => {
  try {
    const meal = await Meal.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!meal) return error(res, 'Meal not found', 404);
    success(res, { meal }, 'Meal updated');
  } catch (err) { next(err); }
};

exports.deleteMeal = async (req, res, next) => {
  try {
    const meal = await Meal.findByIdAndDelete(req.params.id);
    if (!meal) return error(res, 'Meal not found', 404);
    success(res, null, 'Meal deleted');
  } catch (err) { next(err); }
};

exports.getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find().sort('name');
    success(res, { categories });
  } catch (err) { next(err); }
};
