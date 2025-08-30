import fetch from 'node-fetch';

const API_BASE = 'http://localhost:8080/api';

// Test data for diet plan generation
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

async function testGeminiAPI() {
  try {
    console.log('🧪 Testing Gemini API Integration...\n');

    // Step 1: Register a test user
    console.log('1. Registering test user...');
    const registerResponse = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'test-gemini@example.com',
        password: 'testpassword123',
        name: 'Test Gemini User',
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

    // Step 2: Test diet plan generation with Gemini API
    console.log('\n2. Testing Gemini API diet plan generation...');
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
          cuisinePreference: ['Indian', 'Mediterranean'],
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
    console.log('✅ Diet plan generated successfully!');
    console.log('Plan ID:', dietPlanData.data.id);
    console.log('Overall Score:', dietPlanData.data.overallScore);
    console.log('Recommendations:', dietPlanData.data.recommendations.length);
    console.log('Weekly Meal Plan Days:', Object.keys(dietPlanData.data.weeklyMealPlan).length);
    console.log('Supplements:', dietPlanData.data.supplements.length);

               // Step 3: Display sample Gujarati meal plan
           console.log('\n3. Sample Gujarati meal plan (Monday):');
           const mondayMeals = dietPlanData.data.weeklyMealPlan.monday;
           if (mondayMeals) {
             if (mondayMeals.breakfast) {
               console.log('  🍳 Breakfast:', mondayMeals.breakfast.name);
               console.log('    Calories:', mondayMeals.breakfast.calories);
               console.log('    Nutrients:', mondayMeals.breakfast.nutrients.join(', '));
               console.log('    Ingredients:', mondayMeals.breakfast.ingredients?.join(', ') || 'Not specified');
             }
             if (mondayMeals.lunch) {
               console.log('  🍽️  Lunch:', mondayMeals.lunch.name);
               console.log('    Calories:', mondayMeals.lunch.calories);
               console.log('    Nutrients:', mondayMeals.lunch.nutrients.join(', '));
               console.log('    Ingredients:', mondayMeals.lunch.ingredients?.join(', ') || 'Not specified');
             }
             if (mondayMeals.dinner) {
               console.log('  🍴 Dinner:', mondayMeals.dinner.name);
               console.log('    Calories:', mondayMeals.dinner.calories);
               console.log('    Nutrients:', mondayMeals.dinner.nutrients.join(', '));
               console.log('    Ingredients:', mondayMeals.dinner.ingredients?.join(', ') || 'Not specified');
             }
             if (mondayMeals.snacks && mondayMeals.snacks.length > 0) {
               mondayMeals.snacks.forEach((snack, index) => {
                 console.log(`  🍎 Snack ${index + 1} (${snack.time}):`, snack.name);
                 console.log('    Calories:', snack.calories);
                 console.log('    Nutrients:', snack.nutrients.join(', '));
               });
             }
           }

    // Step 4: Display nutritional insights
    console.log('\n4. Nutritional Insights:');
    console.log('  ✅ Strengths:', dietPlanData.data.nutritionalInsights.strengths.join(', '));
    console.log('  ⚠️  Concerns:', dietPlanData.data.nutritionalInsights.concerns.join(', '));
    console.log('  🎯 Priorities:', dietPlanData.data.nutritionalInsights.priorities.join(', '));

    // Step 5: Display supplements and restrictions
    console.log('\n5. Supplements & Restrictions:');
    console.log('  💊 Supplements:', dietPlanData.data.supplements.join(', '));
    console.log('  🚫 Restrictions:', dietPlanData.data.restrictions.join(', '));

    // Step 6: Display daily targets
    console.log('\n6. Daily Nutritional Targets:');
    const targets = dietPlanData.data.dailyTargets;
    console.log(`  Calories: ${targets.calories} kcal`);
    console.log(`  Protein: ${targets.protein}g`);
    console.log(`  Iron: ${targets.iron}mg`);
    console.log(`  Calcium: ${targets.calcium}mg`);
    console.log(`  Folate: ${targets.folate}mcg`);
    console.log(`  Vitamin D: ${targets.vitaminD} IU`);

    console.log('\n🎉 Gemini API integration test completed successfully!');
    console.log('The AI-powered Gujarati diet plan generation is working correctly.');

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

testGeminiAPI();
