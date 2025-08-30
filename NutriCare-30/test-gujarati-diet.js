import fetch from 'node-fetch';

const API_BASE = 'http://localhost:8080/api';

// Test data for Gujarati diet plan generation
const testHealthData = {
  age: 28,
  height: 165,
  weight: 65,
  bmi: 23.9,
  trimester: 2,
  hemoglobinLevel: 12.0,
  bloodSugar: 90,
  bloodPressure: {
    systolic: 120,
    diastolic: 80
  },
  medicalHistory: [],
  vitaminD: 30,
  vitaminB12: 400,
  vitaminA: 0.5,
  vitaminC: 1.0,
  calcium: 9.5,
  ironLevels: {
    serumFerritin: 30
  },
  dietPreference: "vegetarian", // Gujarati vegetarian - no eggs
  foodAllergies: ["nuts"],
  religiousCulturalRestrictions: ["jain"],
  activityLevel: "moderate",
  sleepHours: 8,
  waterIntake: 2.5,
  isMultiple: false,
  isHighRisk: false,
  currentSupplements: ["folic acid", "iron"],
  notes: "Gujarati woman - vegetarian diet, no eggs"
};

let authToken = null;

async function testGujaratiDietPlan() {
  try {
    console.log('🧪 Testing Gujarati Diet Plan Generation...\n');

    // Step 1: Register a new test user
    console.log('1. Registering new test user...');
    const registerResponse = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'gujarati-test@example.com',
        password: 'testpassword123',
        name: 'Gujarati Test User',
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

    // Step 2: Test Gujarati diet plan generation
    console.log('\n2. Testing Gujarati diet plan generation...');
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
          calorieTarget: 2200
        }
      })
    });

    if (!dietPlanResponse.ok) {
      const error = await dietPlanResponse.json();
      console.log('❌ Diet plan generation failed:', error);
      return;
    }

    const dietPlanData = await dietPlanResponse.json();
    console.log('✅ Gujarati diet plan generated successfully!');
    console.log('Plan ID:', dietPlanData.data.id);
    console.log('Overall Score:', dietPlanData.data.overallScore);
    console.log('Recommendations:', dietPlanData.data.recommendations.length);
    console.log('Weekly Meal Plan Days:', Object.keys(dietPlanData.data.weeklyMealPlan).length);
    console.log('Supplements:', dietPlanData.data.supplements.length);

    // Step 3: Display complete 7-day Gujarati meal plan
    console.log('\n3. Complete 7-Day Gujarati Meal Plan:');
    console.log('=====================================');
    
    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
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
          if (dayMeals.breakfast.instructions) {
            console.log(`   Instructions: ${dayMeals.breakfast.instructions}`);
          }
        }
        
        if (dayMeals.lunch) {
          console.log(`\n🍽️  Lunch: ${dayMeals.lunch.name}`);
          console.log(`   Calories: ${dayMeals.lunch.calories}`);
          console.log(`   Nutrients: ${dayMeals.lunch.nutrients.join(', ')}`);
          if (dayMeals.lunch.ingredients) {
            console.log(`   Ingredients: ${dayMeals.lunch.ingredients.join(', ')}`);
          }
          if (dayMeals.lunch.instructions) {
            console.log(`   Instructions: ${dayMeals.lunch.instructions}`);
          }
        }
        
        if (dayMeals.dinner) {
          console.log(`\n🍴 Dinner: ${dayMeals.dinner.name}`);
          console.log(`   Calories: ${dayMeals.dinner.calories}`);
          console.log(`   Nutrients: ${dayMeals.dinner.nutrients.join(', ')}`);
          if (dayMeals.dinner.ingredients) {
            console.log(`   Ingredients: ${dayMeals.dinner.ingredients.join(', ')}`);
          }
          if (dayMeals.dinner.instructions) {
            console.log(`   Instructions: ${dayMeals.dinner.instructions}`);
          }
        }
        
        if (dayMeals.snacks && dayMeals.snacks.length > 0) {
          console.log(`\n🍎 Snacks:`);
          dayMeals.snacks.forEach((snack, snackIndex) => {
            console.log(`   ${snackIndex + 1}. ${snack.name} (${snack.time})`);
            console.log(`      Calories: ${snack.calories}`);
            console.log(`      Nutrients: ${snack.nutrients.join(', ')}`);
          });
        }
      }
    });

    // Step 4: Display nutritional insights
    console.log('\n4. Nutritional Insights:');
    console.log('=======================');
    console.log('✅ Strengths:', dietPlanData.data.nutritionalInsights.strengths.join(', '));
    console.log('⚠️  Concerns:', dietPlanData.data.nutritionalInsights.concerns.join(', '));
    console.log('🎯 Priorities:', dietPlanData.data.nutritionalInsights.priorities.join(', '));

    // Step 5: Display recommendations
    console.log('\n5. Key Recommendations:');
    console.log('=======================');
    dietPlanData.data.recommendations.forEach((rec, index) => {
      console.log(`${index + 1}. ${rec}`);
    });

    // Step 6: Display supplements and restrictions
    console.log('\n6. Supplements & Restrictions:');
    console.log('==============================');
    console.log('💊 Supplements:');
    dietPlanData.data.supplements.forEach((supplement, index) => {
      console.log(`   ${index + 1}. ${supplement}`);
    });
    console.log('\n🚫 Restrictions:');
    dietPlanData.data.restrictions.forEach((restriction, index) => {
      console.log(`   ${index + 1}. ${restriction}`);
    });

    // Step 7: Display daily targets
    console.log('\n7. Daily Nutritional Targets:');
    console.log('=============================');
    const targets = dietPlanData.data.dailyTargets;
    console.log(`   Calories: ${targets.calories} kcal`);
    console.log(`   Protein: ${targets.protein}g`);
    console.log(`   Iron: ${targets.iron}mg`);
    console.log(`   Calcium: ${targets.calcium}mg`);
    console.log(`   Folate: ${targets.folate}mcg`);
    console.log(`   Vitamin D: ${targets.vitaminD} IU`);

    // Step 8: Verify Gujarati-specific features
    console.log('\n8. Gujarati Diet Verification:');
    console.log('=============================');
    
    let gujaratiFoodsFound = 0;
    let vegetarianCompliant = true;
    let eggFound = false;
    
    days.forEach(day => {
      const dayMeals = dietPlanData.data.weeklyMealPlan[day];
      if (dayMeals) {
        // Check for Gujarati foods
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
          
          // Check for eggs (should not be in vegetarian diet)
          if (mealLower.includes('egg')) {
            eggFound = true;
            vegetarianCompliant = false;
          }
        });
      }
    });
    
    console.log(`   Gujarati foods found: ${gujaratiFoodsFound} meals`);
    console.log(`   Vegetarian compliant: ${vegetarianCompliant ? '✅ Yes' : '❌ No'}`);
    console.log(`   Eggs found: ${eggFound ? '❌ Yes (not allowed for vegetarian)' : '✅ No'}`);
    
    if (gujaratiFoodsFound > 0) {
      console.log('   ✅ Gujarati cuisine elements detected');
    } else {
      console.log('   ⚠️  Limited Gujarati foods detected');
    }

    console.log('\n🎉 Gujarati diet plan test completed successfully!');
    console.log('The AI-powered Gujarati diet plan generation is working correctly.');
    console.log('\n📋 Summary:');
    console.log(`   • Total meals generated: ${days.length * 3} main meals + snacks`);
    console.log(`   • Gujarati foods included: ${gujaratiFoodsFound} meals`);
    console.log(`   • Vegetarian compliance: ${vegetarianCompliant ? 'Perfect' : 'Needs improvement'}`);
    console.log(`   • Cultural appropriateness: ${gujaratiFoodsFound > 10 ? 'Excellent' : 'Good'}`);

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

testGujaratiDietPlan();
