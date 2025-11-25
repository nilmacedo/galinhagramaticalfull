import React, { useState } from 'react';
import { GameState, Question, PlayerCustomization, ShopItem } from './types';
import { fetchQuestions } from './services/geminiService.ts';
import MainMenu from './components/MainMenu';
import GameRunner from './components/GameRunner';
import GameOver from './components/GameOver';
import Shop from './components/Shop';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [coins, setCoins] = useState(0); // Currency
  const [levelScore, setLevelScore] = useState(0); // Score within current run
  const [isLoading, setIsLoading] = useState(false);
  const [isShopModeMenu, setIsShopModeMenu] = useState(false);
  
  // Player Inventory / Customization
  const [customization, setCustomization] = useState<PlayerCustomization>({
    skin: 'DEFAULT',
    hasShield: false,
    hasSlowMo: false,
    doubleCoins: false,
    headStart: false
  });

  const startGame = async () => {
    setIsLoading(true);
    try {
        // Fetch 60 questions to support up to 30-50 score
        const fetchedQuestions = await fetchQuestions(60);
        setQuestions(fetchedQuestions);
        setLevelScore(0);
        setGameState(GameState.PLAYING);
    } catch (e) {
        console.error(e);
    } finally {
        setIsLoading(false);
    }
  };

  const calculateCoins = (score: number) => {
      // 5 points = 1 coin
      const baseCoins = Math.floor(score / 5);
      const multiplier = customization.doubleCoins ? 2 : 1;
      return baseCoins * multiplier;
  };

  const handleGameOver = (finalLevelScore: number) => {
    const earnedCoins = calculateCoins(finalLevelScore);
    setCoins(prev => prev + earnedCoins);
    setLevelScore(finalLevelScore);
    setGameState(GameState.GAME_OVER);
  };

  const handleStageComplete = (finalLevelScore: number) => {
      const earnedCoins = calculateCoins(finalLevelScore);
      setCoins(prev => prev + earnedCoins);
      setLevelScore(finalLevelScore);
      setIsShopModeMenu(false); // Accessed from gameplay, not menu
      setGameState(GameState.SHOP);
  };

  const handleRestart = () => {
    // Reset temporary buffs on restart
    setCustomization(prev => ({ 
      ...prev, 
      hasShield: false, 
      hasSlowMo: false,
      doubleCoins: false,
      headStart: false
    }));
    setGameState(GameState.MENU);
  };

  const handleOpenShop = () => {
      setIsShopModeMenu(true);
      setGameState(GameState.SHOP);
  };

  const handleShopBack = () => {
      setGameState(GameState.MENU);
  };

  const handleShopContinue = () => {
      // Start next level
      // Shuffle existing questions for variety or re-fetch?
      // Shuffling ensures we reuse the unused questions from the pool
      const shuffled = [...questions].sort(() => Math.random() - 0.5);
      setQuestions(shuffled);
      setLevelScore(0);
      setGameState(GameState.PLAYING);
  };

  const handlePurchase = (item: ShopItem) => {
      if (coins >= item.cost) {
          setCoins(prev => prev - item.cost);
          setCustomization(prev => {
              const next = { ...prev };
              if (item.type === 'SKIN') {
                  next.skin = item.value;
              } else if (item.id === 'buff_shield') {
                  next.hasShield = true;
              } else if (item.id === 'buff_slow') {
                  next.hasSlowMo = true;
              } else if (item.id === 'buff_double_coins') {
                  next.doubleCoins = true;
              } else if (item.id === 'buff_head_start') {
                  next.headStart = true;
              }
              return next;
          });
      }
  };

  return (
    <div className="min-h-screen w-full bg-slate-950 flex items-center justify-center p-2 md:p-8 font-sans">
        <div className="relative w-full max-w-5xl aspect-video md:h-[650px] bg-slate-800 rounded-xl shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden border-4 border-slate-700 ring-4 ring-slate-900">
            
            {gameState === GameState.MENU && (
                <MainMenu 
                    onStart={startGame} 
                    onOpenShop={handleOpenShop}
                    isLoading={isLoading} 
                    coins={coins} 
                />
            )}

            {gameState === GameState.PLAYING && (
                <GameRunner 
                    questions={questions} 
                    onGameOver={handleGameOver} 
                    onStageComplete={handleStageComplete}
                    onReturnMenu={() => setGameState(GameState.MENU)}
                    customization={customization}
                />
            )}

            {gameState === GameState.GAME_OVER && (
                <GameOver score={levelScore} onRestart={handleRestart} />
            )}

            {gameState === GameState.SHOP && (
                <Shop 
                    score={coins} 
                    inventory={customization} 
                    onPurchase={handlePurchase} 
                    onContinue={handleShopContinue}
                    isModeMenu={isShopModeMenu}
                    onBack={handleShopBack}
                />
            )}

        </div>
    </div>
  );
};

export default App;