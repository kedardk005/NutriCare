import fetch from 'node-fetch';

const API_BASE = 'http://localhost:8080/api';

let authToken = null;
let planId = null;

async function testDashboardFix() {
  try {
    console.log('🔧 Testing Dashboard Fixes...\n');

    // Step 1: Register a test user
    console.log('1. Registering test user...');
    const registerResponse = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'dashboard-fix-2@example.com',
        password: 'testpassword123',
        name: 'Dashboard Test User',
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
        dietPreference: "vegetarian",
        activityLevel: "moderate",
        sleepHours: 8,
        waterIntake: 2.5
      })
    });

    if (!healthEntryResponse.ok) {
      console.log('❌ Health entry creation failed');
      return;
    }

    const savedHealthEntry = await healthEntryResponse.json();
    console.log('✅ Health entry created successfully');

    // Step 3: Create a diet plan
    console.log('\n3. Creating diet plan...');
    const planResponse = await fetch(`${API_BASE}/plans/save`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        healthEntryId: savedHealthEntry._id,
        planType: "ai_generated",
        status: "active",
        overallScore: 85,
        analysisDate: new Date().toISOString(),
        recommendations: ["Eat more iron-rich foods"],
        nutritionalInsights: {
          strengths: ["Good vitamin D levels"],
          concerns: ["Low iron levels"],
          priorities: ["Iron supplementation"]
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
          }
        },
        supplements: ["Iron (18mg daily)"],
        restrictions: ["Limit caffeine"],
        dailyTargets: {
          calories: 2200,
          protein: 75,
          iron: 27,
          calcium: 1000
        },
        isActive: true
      })
    });

    if (!planResponse.ok) {
      console.log('❌ Diet plan creation failed');
      return;
    }

    const savedPlan = await planResponse.json();
    planId = savedPlan.data._id;
    console.log('✅ Diet plan created successfully');
    console.log('Plan ID:', planId);

    // Step 4: Check initial dashboard data
    console.log('\n4. Checking initial dashboard data...');
    const initialDashboardResponse = await fetch(`${API_BASE}/analytics/dashboard`, {
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      }
    });

    if (initialDashboardResponse.ok) {
      const initialDashboard = await initialDashboardResponse.json();
      console.log('✅ Initial dashboard data fetched');
      console.log('Nutrition Score:', initialDashboard.data.nutritionScore);
      console.log('Meal Completion:', initialDashboard.data.mealCompletion);
      console.log('Has Health Data:', initialDashboard.data.hasHealthData);
      console.log('Has Active Plan:', initialDashboard.data.hasActivePlan);
      console.log('Recent Health Entries:', initialDashboard.data.recentHealthEntries?.length || 0);
      console.log('Latest Plan ID:', initialDashboard.data.latestPlan?._id);
    } else {
      console.log('❌ Failed to fetch initial dashboard data');
    }

    // Step 5: Mark breakfast as completed
    console.log('\n5. Marking breakfast as completed...');
    const breakfastResponse = await fetch(`${API_BASE}/analytics/meals/complete`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        planId: planId,
        mealType: "breakfast",
        mealName: "Bajra roti with methi thepla",
        date: new Date().toISOString().split('T')[0],
        notes: "Delicious breakfast!",
        caloriesConsumed: 320
      })
    });

    if (breakfastResponse.ok) {
      console.log('✅ Breakfast marked as completed');
    } else {
      const error = await breakfastResponse.json();
      console.log('❌ Breakfast completion failed:', error);
    }

    // Step 6: Check updated dashboard data
    console.log('\n6. Checking updated dashboard data...');
    const updatedDashboardResponse = await fetch(`${API_BASE}/analytics/dashboard`, {
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      }
    });

    if (updatedDashboardResponse.ok) {
      const updatedDashboard = await updatedDashboardResponse.json();
      console.log('✅ Updated dashboard data fetched');
      console.log('Nutrition Score:', updatedDashboard.data.nutritionScore);
      console.log('Meal Completion:', updatedDashboard.data.mealCompletion);
      console.log('Completed meals:', updatedDashboard.data.mealCompletion.completedMeals);
      console.log('Total meals:', updatedDashboard.data.mealCompletion.totalMeals);
      console.log('Completion rate:', updatedDashboard.data.mealCompletion.completionRate + '%');
    } else {
      console.log('❌ Failed to fetch updated dashboard data');
    }

    // Step 7: Check meal tracking
    console.log('\n7. Checking meal tracking...');
    const trackingResponse = await fetch(`${API_BASE}/analytics/meals/tracking?planId=${planId}`, {
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      }
    });

    if (trackingResponse.ok) {
      const trackingData = await trackingResponse.json();
      console.log('✅ Meal tracking data fetched');
      console.log('Total tracked meals:', trackingData.data.length);
      console.log('Completed meals:', trackingData.data.filter(meal => meal.isCompleted).length);
      
      trackingData.data.forEach(meal => {
        console.log(`  - ${meal.mealType}: ${meal.mealName} (${meal.isCompleted ? 'Completed' : 'Pending'})`);
      });
    }

    console.log('\n🎉 Dashboard fix test completed!');
    console.log('All functionality should now work correctly.');

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

testDashboardFix();
