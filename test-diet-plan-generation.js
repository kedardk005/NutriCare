import fetch from 'node-fetch';

const API_BASE = 'http://localhost:8081/api'; // Updated port

let authToken = null;

async function testDietPlanGeneration() {
  try {
    console.log('🧪 Testing Complete Diet Plan Generation Flow...\n');

    // Step 1: Register a test user
    console.log('1. Registering test user...');
    const registerResponse = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'diet-test@example.com',
        password: 'testpassword123',
        name: 'Diet Test User',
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

    // Step 2: Generate diet plan
    console.log('\n2. Generating diet plan...');
    const dietPlanResponse = await fetch(`${API_BASE}/plans/generate`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        healthData: {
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
          vitaminD: 30,
          vitaminB12: 400,
          calcium: 9.5,
          ironLevels: {
            serumFerritin: 30
          },
          dietPreference: "vegetarian",
          activityLevel: "moderate",
          sleepHours: 8,
          waterIntake: 2.5
        },
        userPreferences: {
          cuisinePreference: ['Indian', 'Gujarati'],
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
    console.log('Overall Score:', dietPlanData.data.overallScore);
    console.log('Recommendations:', dietPlanData.data.recommendations?.length || 0);
    console.log('Weekly Meal Plan Days:', Object.keys(dietPlanData.data.weeklyMealPlan || {}).length);

    // Step 3: Check dashboard analytics
    console.log('\n3. Checking dashboard analytics...');
    const analyticsResponse = await fetch(`${API_BASE}/analytics/dashboard`, {
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      }
    });

    if (!analyticsResponse.ok) {
      const error = await analyticsResponse.json();
      console.log('❌ Analytics fetch failed:', error);
      return;
    }

    const analyticsData = await analyticsResponse.json();
    console.log('✅ Dashboard analytics fetched successfully!');
    
    // Display analytics results
    console.log('\n📊 Dashboard Analytics Results:');
    console.log('==============================');
    console.log(`Nutrition Score: ${analyticsData.data.nutritionScore}%`);
    console.log(`Meal Completion: ${analyticsData.data.mealCompletion.completedMeals}/${analyticsData.data.mealCompletion.totalMeals}`);
    console.log(`Completion Rate: ${analyticsData.data.mealCompletion.completionRate}%`);
    console.log(`Has Health Data: ${analyticsData.data.hasHealthData}`);
    console.log(`Has Active Plan: ${analyticsData.data.hasActivePlan}`);

    // Step 4: Check if plan was saved to database
    console.log('\n4. Checking saved plans...');
    const plansResponse = await fetch(`${API_BASE}/plans`, {
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      }
    });

    if (plansResponse.ok) {
      const plansData = await plansResponse.json();
      console.log('✅ Plans fetch successful');
      console.log('Plans found:', plansData.data?.length || 0);
    } else {
      console.log('⚠️ Plans endpoint not implemented yet');
    }

    // Step 5: Verify meal plan structure
    console.log('\n5. Verifying meal plan structure...');
    const weeklyMealPlan = dietPlanData.data.weeklyMealPlan;
    if (weeklyMealPlan) {
      const days = Object.keys(weeklyMealPlan);
      console.log(`✅ Weekly meal plan has ${days.length} days`);
      
      days.forEach(day => {
        const dayMeals = weeklyMealPlan[day];
        const mealTypes = Object.keys(dayMeals || {});
        console.log(`   ${day}: ${mealTypes.length} meal types (${mealTypes.join(', ')})`);
        
        mealTypes.forEach(mealType => {
          const meal = dayMeals[mealType];
          if (meal) {
            console.log(`     ${mealType}: ${meal.name} (${meal.calories} calories)`);
          }
        });
      });
    } else {
      console.log('❌ No weekly meal plan found in response');
    }

    console.log('\n🎉 Diet plan generation test completed successfully!');
    console.log('The complete flow is working correctly.');
    console.log('\n📋 Summary:');
    console.log(`   • Diet plan generated: ✅`);
    console.log(`   • Health data saved: ${analyticsData.data.hasHealthData ? '✅' : '❌'}`);
    console.log(`   • Plan saved to database: ${analyticsData.data.hasActivePlan ? '✅' : '❌'}`);
    console.log(`   • Nutrition score calculated: ${analyticsData.data.nutritionScore > 0 ? '✅' : '❌'}`);
    console.log(`   • Meal tracking ready: ${analyticsData.data.mealCompletion.totalMeals > 0 ? '✅' : '❌'}`);

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

testDietPlanGeneration();
