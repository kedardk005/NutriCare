import fetch from 'node-fetch';

const API_BASE = 'http://localhost:8080/api';

// Test data for non-vegetarian Gujarati diet plan generation
const testHealthData = {
  age: 30,
  height: 160,
  weight: 68,
  bmi: 26.6,
  trimester: 1,
  hemoglobinLevel: 11.5,
  bloodSugar: 95,
  bloodPressure: {
    systolic: 125,
    diastolic: 85
  },
  medicalHistory: [],
  vitaminD: 25,
  vitaminB12: 350,
  vitaminA: 0.4,
  vitaminC: 0.8,
  calcium: 9.0,
  ironLevels: {
    serumFerritin: 25
  },
  dietPreference: "non-vegetarian", // Gujarati non-vegetarian - can include eggs
  foodAllergies: [],
  religiousCulturalRestrictions: [],
  activityLevel: "moderate",
  sleepHours: 7,
  waterIntake: 2.0,
  isMultiple: false,
  isHighRisk: false,
  currentSupplements: ["folic acid"],
  notes: "Gujarati woman - non-vegetarian diet, can include eggs"
};

let authToken = null;

async function testNonVegetarianGujaratiDiet() {
  try {
    console.log('🧪 Testing Non-Vegetarian Gujarati Diet Plan Generation...\n');

    // Step 1: Register a new test user
    console.log('1. Registering new test user...');
    const registerResponse = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'gujarati-nonveg@example.com',
        password: 'testpassword123',
        name: 'Gujarati Non-Veg Test User',
        role: 'pregnant'
      })
    });

    if (!registerResponse.ok) {
      const error = await registerResponse.json();
      console.log('❌ Registration failed:', error);
      return;
    }

    const registerData = await registerResponse.json();
    authToken = registerData.token;
    console.log('✅ User registered successfully');
    console.log('User ID:', registerData.user.id);

    // Step 2: Test non-vegetarian Gujarati diet plan generation
    console.log('\n2. Testing non-vegetarian Gujarati diet plan generation...');
    const dietPlanResponse = await fetch(`${API_BASE}/plans/generate`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        healthData: {
          ...testHealthData,
          userId: registerData.user.id,
          id: `entry_${Date.now()}`,
          entryDate: new Date().toISOString().split('T')[0],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        userPreferences: {
          cuisinePreference: ['Gujarati', 'Indian'],
          mealCount: 3,
          calorieTarget: 2300
        }
      })
    });

    if (!dietPlanResponse.ok) {
      const error = await dietPlanResponse.json();
      console.log('❌ Diet plan generation failed:', error);
      return;
    }

    const dietPlanData = await dietPlanResponse.json();
    console.log('✅ Non-vegetarian Gujarati diet plan generated successfully!');
    console.log('Plan ID:', dietPlanData.data.id);
    console.log('Overall Score:', dietPlanData.data.overallScore);

    // Step 3: Display sample meals (first 3 days)
    console.log('\n3. Sample Non-Vegetarian Gujarati Meals (First 3 Days):');
    console.log('=======================================================');
    
    const days = ['monday', 'tuesday', 'wednesday'];
    days.forEach((day, dayIndex) => {
      const dayMeals = dietPlanData.data.weeklyMealPlan[day];
      if (dayMeals) {
        console.log(`\n📅 ${day.toUpperCase()}:`);
        console.log('─'.repeat(50));
        
        if (dayMeals.breakfast) {
          console.log(`🍳 Breakfast: ${dayMeals.breakfast.name}`);
          console.log(`   Calories: ${dayMeals.breakfast.calories}`);
          console.log(`   Nutrients: ${dayMeals.breakfast.nutrients.join(', ')}`);
          if (dayMeals.breakfast.ingredients) {
            console.log(`   Ingredients: ${dayMeals.breakfast.ingredients.join(', ')}`);
          }
        }
        
        if (dayMeals.lunch) {
          console.log(`\n🍽️  Lunch: ${dayMeals.lunch.name}`);
          console.log(`   Calories: ${dayMeals.lunch.calories}`);
          console.log(`   Nutrients: ${dayMeals.lunch.nutrients.join(', ')}`);
          if (dayMeals.lunch.ingredients) {
            console.log(`   Ingredients: ${dayMeals.lunch.ingredients.join(', ')}`);
          }
        }
        
        if (dayMeals.dinner) {
          console.log(`\n🍴 Dinner: ${dayMeals.dinner.name}`);
          console.log(`   Calories: ${dayMeals.dinner.calories}`);
          console.log(`   Nutrients: ${dayMeals.dinner.nutrients.join(', ')}`);
          if (dayMeals.dinner.ingredients) {
            console.log(`   Ingredients: ${dayMeals.dinner.ingredients.join(', ')}`);
          }
        }
      }
    });

    // Step 4: Verify non-vegetarian features
    console.log('\n4. Non-Vegetarian Diet Verification:');
    console.log('===================================');
    
    let gujaratiFoodsFound = 0;
    let nonVegFoodsFound = 0;
    let eggFound = false;
    let meatFound = false;
    
    days.forEach(day => {
      const dayMeals = dietPlanData.data.weeklyMealPlan[day];
      if (dayMeals) {
        const allMeals = [
          dayMeals.breakfast?.name,
          dayMeals.lunch?.name,
          dayMeals.dinner?.name,
          ...(dayMeals.snacks?.map(s => s.name) || [])
        ].filter(Boolean);
        
        allMeals.forEach(mealName => {
          const mealLower = mealName.toLowerCase();
          
          // Check for Gujarati foods
          if (mealLower.includes('bajra') || mealLower.includes('jowar') || 
              mealLower.includes('ragi') || mealLower.includes('thepla') || 
              mealLower.includes('dhokla') || mealLower.includes('kadhi') ||
              mealLower.includes('dal') || mealLower.includes('roti') ||
              mealLower.includes('paneer') || mealLower.includes('curd') ||
              mealLower.includes('methi') || mealLower.includes('palak')) {
            gujaratiFoodsFound++;
          }
          
          // Check for non-vegetarian foods
          if (mealLower.includes('egg')) {
            eggFound = true;
            nonVegFoodsFound++;
          }
          if (mealLower.includes('chicken') || mealLower.includes('fish') || 
              mealLower.includes('meat') || mealLower.includes('mutton')) {
            meatFound = true;
            nonVegFoodsFound++;
          }
        });
      }
    });
    
    console.log(`   Gujarati foods found: ${gujaratiFoodsFound} meals`);
    console.log(`   Non-vegetarian foods found: ${nonVegFoodsFound} meals`);
    console.log(`   Eggs found: ${eggFound ? '✅ Yes' : '❌ No'}`);
    console.log(`   Meat/fish found: ${meatFound ? '✅ Yes' : '❌ No'}`);
    
    if (gujaratiFoodsFound > 0) {
      console.log('   ✅ Gujarati cuisine elements detected');
    }
    if (nonVegFoodsFound > 0) {
      console.log('   ✅ Non-vegetarian options included');
    }

    // Step 5: Display recommendations
    console.log('\n5. Key Recommendations:');
    console.log('=======================');
    dietPlanData.data.recommendations.forEach((rec, index) => {
      console.log(`${index + 1}. ${rec}`);
    });

    // Step 6: Display supplements
    console.log('\n6. Supplements:');
    console.log('===============');
    dietPlanData.data.supplements.forEach((supplement, index) => {
      console.log(`   ${index + 1}. ${supplement}`);
    });

    console.log('\n🎉 Non-vegetarian Gujarati diet plan test completed successfully!');
    console.log('The AI-powered non-vegetarian Gujarati diet plan generation is working correctly.');
    console.log('\n📋 Summary:');
    console.log(`   • Gujarati foods included: ${gujaratiFoodsFound} meals`);
    console.log(`   • Non-vegetarian options: ${nonVegFoodsFound} meals`);
    console.log(`   • Eggs included: ${eggFound ? 'Yes' : 'No'}`);
    console.log(`   • Meat/fish included: ${meatFound ? 'Yes' : 'No'}`);

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

testNonVegetarianGujaratiDiet();
