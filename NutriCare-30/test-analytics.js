import fetch from 'node-fetch';

const API_BASE = 'http://localhost:8080/api';

let authToken = null;

async function testAnalyticsAPI() {
  try {
    console.log('🧪 Testing Analytics API...\n');

    // Step 1: Register a test user
    console.log('1. Registering test user...');
    const registerResponse = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'analytics-test-3@example.com',
        password: 'testpassword123',
        name: 'Analytics Test User',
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

    // Step 2: Create a health entry
    console.log('\n2. Creating health entry...');
    const healthEntryResponse = await fetch(`${API_BASE}/health/entries`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        entryDate: new Date().toISOString().split('T')[0],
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
      })
    });

    if (!healthEntryResponse.ok) {
      const error = await healthEntryResponse.json();
      console.log('❌ Health entry creation failed:', error);
      return;
    }

    const healthEntryData = await healthEntryResponse.json();
    console.log('✅ Health entry created successfully');
    console.log('Health Entry ID:', healthEntryData._id);

    // Step 3: Create a diet plan
    console.log('\n3. Creating diet plan...');
    const planResponse = await fetch(`${API_BASE}/plans/save`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        healthEntryId: healthEntryData._id,
        planType: "ai_generated",
        status: "active",
        overallScore: 85,
        analysisDate: new Date().toISOString(),
        recommendations: [
          "Increase iron-rich foods",
          "Add more calcium sources"
        ],
        nutritionalInsights: {
          strengths: ["Good vitamin D levels", "Adequate water intake"],
          concerns: ["Low iron levels", "Below optimal calcium"],
          priorities: ["Iron supplementation", "Calcium-rich diet"]
        },
        weeklyMealPlan: {
          monday: {
            breakfast: {
              name: "Bajra roti with methi thepla",
              calories: 320,
              nutrients: ["Iron", "Folate", "Calcium"]
            },
            lunch: {
              name: "Toor dal with brown rice",
              calories: 480,
              nutrients: ["Iron", "Protein", "Folate"]
            },
            dinner: {
              name: "Jowar roti with palak paneer",
              calories: 520,
              nutrients: ["Protein", "Iron", "Calcium"]
            }
          },
          tuesday: {
            breakfast: {
              name: "Ragi dosa with coconut chutney",
              calories: 320,
              nutrients: ["Iron", "Calcium", "Protein"]
            },
            lunch: {
              name: "Moong dal khichdi with kadhi",
              calories: 480,
              nutrients: ["Protein", "Iron", "Probiotics"]
            },
            dinner: {
              name: "Bajra roti with dal fry",
              calories: 520,
              nutrients: ["Iron", "Protein", "Fiber"]
            }
          }
        },
        supplements: [
          "Iron (18mg daily)",
          "Folic acid (400mcg)",
          "Vitamin D (1000 IU)"
        ],
        restrictions: [
          "Limit caffeine",
          "Avoid raw fish",
          "Moderate sodium intake"
        ],
        dailyTargets: {
          calories: 2200,
          protein: 75,
          iron: 27,
          calcium: 1000,
          folate: 600,
          vitaminD: 600
        },
        isActive: true
      })
    });

    if (!planResponse.ok) {
      const error = await planResponse.json();
      console.log('❌ Plan creation failed:', error);
      return;
    }

    const planData = await planResponse.json();
    console.log('✅ Diet plan created successfully');
    console.log('Plan ID:', planData.data._id);

    // Step 4: Mark some meals as completed
    console.log('\n4. Marking meals as completed...');
    const today = new Date().toISOString().split('T')[0];
    
    const mealCompletionPromises = [
      fetch(`${API_BASE}/analytics/meals/complete`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          planId: planData.data._id,
          mealType: "breakfast",
          mealName: "Bajra roti with methi thepla",
          date: today,
          notes: "Delicious and nutritious!",
          caloriesConsumed: 320
        })
      }),
      fetch(`${API_BASE}/analytics/meals/complete`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          planId: planData.data._id,
          mealType: "lunch",
          mealName: "Toor dal with brown rice",
          date: today,
          notes: "Very satisfying meal",
          caloriesConsumed: 480
        })
      })
    ];

    const mealResponses = await Promise.all(mealCompletionPromises);
    const successfulMeals = mealResponses.filter(response => response.ok).length;
    console.log(`✅ ${successfulMeals}/2 meals marked as completed`);

    // Step 5: Test dashboard analytics
    console.log('\n5. Testing dashboard analytics...');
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
    console.log('\n📊 Analytics Results:');
    console.log('=====================');
    console.log(`Nutrition Score: ${analyticsData.data.nutritionScore}%`);
    console.log(`Meal Completion: ${analyticsData.data.mealCompletion.completedMeals}/${analyticsData.data.mealCompletion.totalMeals}`);
    console.log(`Completion Rate: ${analyticsData.data.mealCompletion.completionRate}%`);
    console.log(`Today's Meals: ${analyticsData.data.mealCompletion.todayCompleted}/${analyticsData.data.mealCompletion.todayMeals}`);
    console.log(`Has Health Data: ${analyticsData.data.hasHealthData}`);
    console.log(`Has Active Plan: ${analyticsData.data.hasActivePlan}`);

    // Step 6: Test meal tracking
    console.log('\n6. Testing meal tracking...');
    const trackingResponse = await fetch(`${API_BASE}/analytics/meals/tracking?planId=${planData.data._id}`, {
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      }
    });

    if (!trackingResponse.ok) {
      const error = await trackingResponse.json();
      console.log('❌ Meal tracking fetch failed:', error);
      return;
    }

    const trackingData = await trackingResponse.json();
    console.log('✅ Meal tracking data fetched successfully!');
    console.log(`Total tracked meals: ${trackingData.data.length}`);
    console.log(`Completed meals: ${trackingData.data.filter(meal => meal.isCompleted).length}`);

    console.log('\n🎉 Analytics API test completed successfully!');
    console.log('The dashboard analytics system is working correctly.');

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

testAnalyticsAPI();
