// To view console logs, go to "c:\Users\{username}\AppData\Local\Temp\Battlefield 6\PortalLog.txt"

// Set these yourself
let startingScore = 0;               // What should both teams start at
let targetScore = 10;                // One either team reaches this score, the game will end and that team will win
let ticks = 10;                      // This is how often game will run score update
let scorePerOwnedPointPerTick = 1;   // How many points should a team win for each point it owns every time the clock ticks


// Script starter
export async function OnGameModeStarted() {
    // We do this so that you don't have to manually add/set/update each capture point individually.
    let allCapturePoints = mod.AllCapturePoints();
    let capturePointsCount = mod.CountOf(allCapturePoints);


    console.log("Getting capture points: ", capturePointsCount);
    for (let x = 0; x < capturePointsCount; x++) {
        let capturePoint = mod.ValueInArray(allCapturePoints, x);
        let capturePointObjectId = mod.GetObjId(capturePoint);
        console.log("Getting capture point with ObjectId:", capturePointObjectId);
        mod.EnableCapturePointDeploying(capturePoint, true);
        mod.EnableGameModeObjective(capturePoint, true);
        mod.SetCapturePointCapturingTime(capturePoint, 10);
        mod.SetCapturePointNeutralizationTime(capturePoint, 10);
        mod.SetMaxCaptureMultiplier(capturePoint, 1);
    }


    // Set the target score
    console.log("Setting target score to: ", targetScore);
    mod.SetGameModeTargetScore(targetScore);


    let team1 = mod.GetTeam(1);
    let team2 = mod.GetTeam(2);
        
    console.log("Setting team starting scores to: ", startingScore);
    mod.SetGameModeScore(team1, startingScore);
    mod.SetGameModeScore(team2, startingScore);


    console.log("Setting scoreboard type to two teams ");
    mod.SetScoreboardType(mod.ScoreboardType.CustomTwoTeams);


    // Main scoring loop
    var loopCount = 0;
    let capturePointsOwnedTeam1 = 0;
    let capturePointsOwnedTeam2 = 0;


    while (mod.GetMatchTimeRemaining() > 0) {
        // Log duration
        console.log("Total Ticks = ", loopCount);
        console.log("Match time = ", loopCount * 10 / 60, " minutes." );
        loopCount++;


        // Get the current scores
        let currentScoreTeam1 = mod.GetGameModeScore(team1);
        let currentScoreTeam2 = mod.GetGameModeScore(team2);
        console.log("Team1 Score = ", currentScoreTeam1);
        console.log("Team2 Score = ", currentScoreTeam2);


        // Reset current capture point count ready to for recalc
        capturePointsOwnedTeam1 = 0;
        capturePointsOwnedTeam2 = 0;
        
        // Loop through capture points to count how many each team currently holds
        for (let x = 0; x < capturePointsCount; x++) {
            let capturePoint = mod.ValueInArray(allCapturePoints, x);
            let capturePointObjectId = mod.GetObjId(capturePoint);
            
            console.log("Checking Capture Point by ObjectId ", capturePointObjectId);


            let capturePointOwnerTeam = mod.GetCurrentOwnerTeam(capturePoint);


            if (mod.Equals(capturePointOwnerTeam, team1)) {
                console.log("Capture Point ", capturePointObjectId, " is owned by team1");
                capturePointsOwnedTeam1 += scorePerOwnedPointPerTick;
            } 
            else if (mod.Equals(capturePointOwnerTeam, team2)) {
                capturePointsOwnedTeam2 += scorePerOwnedPointPerTick;
                console.log("Capture Point ", capturePointObjectId, " is owned by team2");
            } 
            else {
                console.log("Capture Point ", capturePointObjectId, " is not owned by anyone");
            }
        }


        console.log("Team1 Capture Points = ", capturePointsOwnedTeam1);
        console.log("Team2 Capture Points = ", capturePointsOwnedTeam2);


        // then increase the score accordingly
        currentScoreTeam1 += capturePointsOwnedTeam1;
        currentScoreTeam2 += capturePointsOwnedTeam2;


        console.log("Team1 Score = ", currentScoreTeam1);
        console.log("Team2 Score = ", currentScoreTeam2);


        // And tell the game the current score
        mod.SetGameModeScore(team1, currentScoreTeam1);
        mod.SetGameModeScore(team2, currentScoreTeam2);


        // Update Scoreboard Total
        console.log("Updating Scoreboard total");
        mod.SetScoreboardHeader(mod.Message("Score: ", currentScoreTeam1), mod.Message("Score: ", currentScoreTeam2));


        // Do everything again in 10 seconds
        console.log("Waiting 10 seconds");
        await mod.Wait(ticks);
    }
}


export function OnPlayerDeployed(eventPlayer: mod.Player): void {
    if (mod.GetSoldierState(eventPlayer, mod.SoldierStateBool.IsAISoldier)) {
        mod.AIBattlefieldBehavior(eventPlayer);
    }
}
