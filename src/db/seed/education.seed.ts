import { db } from '../../db';
import {
    educationLevels,
    educationModules,
    educationLessons,
    educationModuleQuizzes,
    educationLevelQuizzes,
    dailyChallengeQuestions,
} from '../schema/education';
import dotenv from 'dotenv';

dotenv.config();

// ============================================
// EDUCATION SEED SCRIPT
// Seeds all curriculum data into PostgreSQL
// Run: npx ts-node src/db/seed/education.seed.ts
// Safe to re-run — uses upsert (insert or ignore)
// ============================================

// ============================================
// STEP 1 — LEVELS DATA
// 5 levels: Beginner → Intermediate → Advanced → Expert → Master
// ============================================

const levelsData = [
    {
        slug: 'beginner',
        title: 'Beginner',
        description: 'Build your financial foundation. Learn the basics of money, budgeting, saving, and investing.',
        order: 1,
        xpRequired: 0,
        isActive: true,
    },
    {
        slug: 'intermediate',
        title: 'Intermediate',
        description: 'Deepen your knowledge. Explore stocks, bonds, ETFs, and portfolio building.',
        order: 2,
        xpRequired: 1000,
        isActive: true,
    },
    {
        slug: 'advanced',
        title: 'Advanced',
        description: 'Go beyond the basics. Learn technical analysis, options, and advanced strategies.',
        order: 3,
        xpRequired: 5000,
        isActive: true,
    },
    {
        slug: 'expert',
        title: 'Expert',
        description: 'Think like a professional. Master portfolio construction, macroeconomics, and risk management.',
        order: 4,
        xpRequired: 10000,
        isActive: true,
    },
    {
        slug: 'master',
        title: 'Master',
        description: 'The pinnacle of financial mastery. Advanced analysis, derivatives, global markets, and professional portfolio management.',
        order: 5,
        xpRequired: 25000,
        isActive: true,
    },
];

// ============================================
// STEP 2 — MODULES DATA
// Each module belongs to a level (by slug)
// ============================================

const modulesData = [
    // ── BEGINNER MODULES ──────────────────────
    {
        levelSlug: 'beginner',
        slug: 'money-management',
        title: 'Money Management',
        description: 'Learn how to budget, save, and build healthy financial habits.',
        order: 1,
        xpReward: 150,
        estimatedMinutes: 15,
    },
    {
        levelSlug: 'beginner',
        slug: 'what-is-investing',
        title: 'What Is Investing?',
        description: 'Understand why investing exists and how it works.',
        order: 2,
        xpReward: 150,
        estimatedMinutes: 15,
    },
    {
        levelSlug: 'beginner',
        slug: 'stocks-basics',
        title: 'Stocks Explained',
        description: 'Learn what ownership in a company means in plain English.',
        order: 3,
        xpReward: 150,
        estimatedMinutes: 15,
    },
    {
        levelSlug: 'beginner',
        slug: 'bonds-basics',
        title: 'Bonds & Fixed Income',
        description: 'Understand lending, income, and stability.',
        order: 4,
        xpReward: 150,
        estimatedMinutes: 15,
    },
    {
        levelSlug: 'beginner',
        slug: 'risk-and-return',
        title: 'Risk & Return',
        description: 'Understand risk before you take it.',
        order: 5,
        xpReward: 150,
        estimatedMinutes: 15,
    },

    // ── INTERMEDIATE MODULES ──────────────────
    {
        levelSlug: 'intermediate',
        slug: 'asset-allocation',
        title: 'Asset Allocation',
        description: 'Use mix — not prediction — as the foundation of investing.',
        order: 1,
        xpReward: 150,
        estimatedMinutes: 20,
    },
    {
        levelSlug: 'intermediate',
        slug: 'etfs-and-mutual-funds',
        title: 'ETFs vs Mutual Funds',
        description: 'Compare investment vehicles simply and clearly.',
        order: 2,
        xpReward: 150,
        estimatedMinutes: 20,
    },
    {
        levelSlug: 'intermediate',
        slug: 'market-cycles',
        title: 'Market Cycles',
        description: 'Recognize bull, bear, and sideways market phases.',
        order: 3,
        xpReward: 150,
        estimatedMinutes: 20,
    },
    {
        levelSlug: 'intermediate',
        slug: 'diversification',
        title: 'Diversification',
        description: 'Learn why spreading risk protects your portfolio.',
        order: 4,
        xpReward: 150,
        estimatedMinutes: 20,
    },
    {
        levelSlug: 'intermediate',
        slug: 'rebalancing',
        title: 'Rebalancing',
        description: 'Learn when and why to rebalance your portfolio.',
        order: 5,
        xpReward: 150,
        estimatedMinutes: 20,
    },

    // ── ADVANCED MODULES ──────────────────────
    {
        levelSlug: 'advanced',
        slug: 'portfolio-construction',
        title: 'Portfolio Construction',
        description: 'Learn how professional portfolios are built.',
        order: 1,
        xpReward: 150,
        estimatedMinutes: 25,
    },
    {
        levelSlug: 'advanced',
        slug: 'valuation-basics',
        title: 'Valuation Basics',
        description: 'Learn the difference between price and value.',
        order: 2,
        xpReward: 150,
        estimatedMinutes: 25,
    },
    {
        levelSlug: 'advanced',
        slug: 'technical-analysis',
        title: 'Technical Analysis',
        description: 'Read charts and understand price patterns.',
        order: 3,
        xpReward: 150,
        estimatedMinutes: 25,
    },
    {
        levelSlug: 'advanced',
        slug: 'risk-management',
        title: 'Risk Management',
        description: 'Manage downside exposure with discipline.',
        order: 4,
        xpReward: 150,
        estimatedMinutes: 25,
    },
    {
        levelSlug: 'advanced',
        slug: 'macro-influence',
        title: 'Macro Influence',
        description: 'See how interest rates and inflation affect markets.',
        order: 5,
        xpReward: 150,
        estimatedMinutes: 25,
    },

    // ── EXPERT MODULES ────────────────────────
    {
        levelSlug: 'expert',
        slug: 'behavioral-finance',
        title: 'Behavioral Finance',
        description: 'Master emotional decision-making in investing.',
        order: 1,
        xpReward: 150,
        estimatedMinutes: 30,
    },
    {
        levelSlug: 'expert',
        slug: 'institutional-thinking',
        title: 'Institutional Thinking',
        description: 'View portfolios the way professional investors do.',
        order: 2,
        xpReward: 150,
        estimatedMinutes: 30,
    },
    {
        levelSlug: 'expert',
        slug: 'stress-testing',
        title: 'Stress Testing',
        description: 'Test your portfolio resilience across difficult environments.',
        order: 3,
        xpReward: 150,
        estimatedMinutes: 30,
    },
    {
        levelSlug: 'expert',
        slug: 'tax-awareness',
        title: 'Tax-Aware Investing',
        description: 'Improve long-term after-tax outcomes conceptually.',
        order: 4,
        xpReward: 150,
        estimatedMinutes: 30,
    },
    {
        levelSlug: 'expert',
        slug: 'long-term-strategy',
        title: 'Long-Term Strategy',
        description: 'Build durable strategy habits that stand the test of time.',
        order: 5,
        xpReward: 150,
        estimatedMinutes: 30,
    },

    // ══════════════ MASTER MODULES ══════════════
    {
        levelSlug: 'master',
        slug: 'financial-statement-analysis',
        title: 'Financial Statement Analysis',
        description: 'Read income statements, balance sheets, and cash flow like an analyst.',
        order: 1,
        xpReward: 150,
        estimatedMinutes: 35,
    },
    {
        levelSlug: 'master',
        slug: 'fixed-income-analysis',
        title: 'Fixed Income Analysis',
        description: 'Measure yield, duration, convexity, and credit risk in bonds.',
        order: 2,
        xpReward: 150,
        estimatedMinutes: 35,
    },
    {
        levelSlug: 'master',
        slug: 'options-and-derivatives',
        title: 'Options and Derivatives',
        description: 'Understand how options work, how they are priced, and how professionals use them.',
        order: 3,
        xpReward: 150,
        estimatedMinutes: 35,
    },
    {
        levelSlug: 'master',
        slug: 'factor-investing',
        title: 'Factor Investing',
        description: 'Explore the drivers of returns behind value, momentum, quality, and more.',
        order: 4,
        xpReward: 150,
        estimatedMinutes: 35,
    },
    {
        levelSlug: 'master',
        slug: 'global-markets',
        title: 'Global Markets and Currency',
        description: 'Navigate international investing, currency risk, and emerging markets.',
        order: 5,
        xpReward: 150,
        estimatedMinutes: 35,
    },
    {
        levelSlug: 'master',
        slug: 'alternative-investments',
        title: 'Alternative Investments',
        description: 'Evaluate real estate, private equity, hedge funds, and commodities.',
        order: 6,
        xpReward: 150,
        estimatedMinutes: 35,
    },
    {
        levelSlug: 'master',
        slug: 'advanced-portfolio-management',
        title: 'Advanced Portfolio Management',
        description: 'Manage risk, measure performance, and act as a fiduciary.',
        order: 7,
        xpReward: 150,
        estimatedMinutes: 35,
    },
];

// ============================================
// STEP 3 — LESSONS DATA
// Each lesson belongs to a module (by slug)
// Content is in English — Spanish optional
// All five levels (Beginner, Intermediate, Advanced, Expert, Master) are fully seeded
// ============================================

const lessonsData = [
    // ── MONEY MANAGEMENT ─────────────────────
    {
        moduleSlug: 'money-management',
        slug: 'building-a-budget',
        title: 'Building a Budget',
        content: `A budget is a plan for your money. It tells your dollars where to go instead of wondering where they went.

The simplest budgeting method is the 50/30/20 rule:
- 50% of your income goes to needs (rent, food, utilities)
- 30% goes to wants (entertainment, dining out)
- 20% goes to savings and debt repayment

Start by tracking what you spend for one month. Most people are surprised by where their money actually goes. Once you know your spending patterns, you can make a plan that works for your real life — not an imaginary one.

KEY CONCEPT: A budget is not a restriction. It is permission to spend on what matters most to you.

DID YOU KNOW? People who write down their financial goals are 42% more likely to achieve them than those who do not.`,
        order: 1,
        xpReward: 50,
        estimatedMinutes: 5,
    },
    {
        moduleSlug: 'money-management',
        slug: 'emergency-funds',
        title: 'Emergency Funds',
        content: `An emergency fund is money set aside for unexpected expenses — a job loss, medical bill, or car repair. It is not an investment. It is protection.

The standard recommendation is 3 to 6 months of living expenses. If your monthly expenses are $3,000, your target emergency fund is $9,000 to $18,000.

Where should you keep it? A high-yield savings account. It should be easy to access but not so easy that you spend it on non-emergencies.

KEY CONCEPT: Your emergency fund is the foundation of your financial life. Build it before investing.

DID YOU KNOW? 40% of Americans cannot cover an unexpected $400 expense without borrowing money. An emergency fund puts you in the protected majority.`,
        order: 2,
        xpReward: 50,
        estimatedMinutes: 5,
    },
    {
        moduleSlug: 'money-management',
        slug: 'saving-strategies',
        title: 'Saving Strategies',
        content: `Saving money consistently is one of the most powerful financial habits you can build. The key is to make it automatic.

Pay yourself first. Before you pay any bill, transfer a set amount to your savings account on payday. Treat it like a non-negotiable expense.

Even small amounts matter. Saving $5 per day is $1,825 per year. Over 10 years with compound interest, that could grow significantly.

KEY CONCEPT: Consistency beats amount. Saving $100 every month for 30 years beats saving $1,000 occasionally.

DID YOU KNOW? The average American saves about 5% of their income. Financial experts recommend saving at least 15% for long-term security.`,
        order: 3,
        xpReward: 50,
        estimatedMinutes: 5,
    },

    // ── WHAT IS INVESTING ─────────────────────
    {
        moduleSlug: 'what-is-investing',
        slug: 'why-invest',
        title: 'Why Invest?',
        content: `Investing is putting your money to work so it can grow over time. Without investing, inflation slowly erodes the purchasing power of your savings.

If you keep $10,000 in cash for 30 years and inflation averages 3% per year, that money will only buy what $4,120 buys today. Investing helps your money grow faster than inflation.

The stock market has historically returned about 7-10% per year on average over long periods. That means money invested wisely tends to grow significantly over time.

KEY CONCEPT: Investing is not gambling. Gambling creates risk out of nothing. Investing takes on existing risk in exchange for potential reward.

DID YOU KNOW? If you had invested $1,000 in the S&P 500 in 1990, it would be worth over $20,000 today.`,
        order: 1,
        xpReward: 50,
        estimatedMinutes: 5,
    },
    {
        moduleSlug: 'what-is-investing',
        slug: 'compound-interest',
        title: 'The Power of Compound Interest',
        content: `Compound interest is earning interest on your interest. It is the most powerful force in personal finance.

If you invest $1,000 at 8% per year:
- After 10 years: $2,159
- After 20 years: $4,661
- After 30 years: $10,063

Your money more than doubled in the first 10 years — but grew 5x more in the next 20. This is the magic of compounding. The longer you wait, the faster your money grows.

KEY CONCEPT: Time is the most important ingredient in compound interest. Starting early matters more than investing large amounts later.

DID YOU KNOW? Albert Einstein reportedly called compound interest the eighth wonder of the world.`,
        order: 2,
        xpReward: 50,
        estimatedMinutes: 5,
    },
    {
        moduleSlug: 'what-is-investing',
        slug: 'time-horizon',
        title: 'Time Horizon',
        content: `Your time horizon is how long you plan to keep money invested before you need it. It is one of the most important factors in choosing how to invest.

Short time horizon (1-3 years): Keep money safe. Use savings accounts or short-term bonds. You cannot afford to lose it.

Medium time horizon (3-10 years): A balanced mix of stocks and bonds makes sense.

Long time horizon (10+ years): You can afford to take more risk because you have time to recover from downturns.

KEY CONCEPT: Your time horizon determines your risk tolerance. Never invest money you will need within 2 years in stocks.

DID YOU KNOW? The stock market has never had a negative 20-year period in history. Time in the market beats timing the market.`,
        order: 3,
        xpReward: 50,
        estimatedMinutes: 5,
    },

    // ── STOCKS BASICS ─────────────────────────
    {
        moduleSlug: 'stocks-basics',
        slug: 'what-is-a-stock',
        title: 'What Is a Stock?',
        content: `A stock represents a share of ownership in a company. When you buy a stock, you become a part-owner — called a shareholder — of that business.

If the company grows and becomes more valuable, your shares become worth more. If the company does well, it may also pay you a portion of its profits — called a dividend.

Companies issue stock to raise money. Instead of borrowing from a bank, they sell pieces of ownership to investors like you.

KEY CONCEPT: Stocks are not pieces of paper. They are real ownership stakes in real businesses.

DID YOU KNOW? The New York Stock Exchange (NYSE) was founded in 1792 under a buttonwood tree on Wall Street.`,
        order: 1,
        xpReward: 50,
        estimatedMinutes: 5,
    },
    {
        moduleSlug: 'stocks-basics',
        slug: 'how-stocks-are-traded',
        title: 'How Stocks Are Traded',
        content: `Stocks are bought and sold on stock exchanges — marketplaces where buyers and sellers meet. The biggest exchanges in the US are the NYSE and NASDAQ.

When you want to buy a stock, you place an order through a brokerage account. The price you pay depends on what other investors are willing to sell for at that moment.

Stock prices change constantly during trading hours — Monday through Friday from 9:30 AM to 4:00 PM Eastern Time.

KEY CONCEPT: Stock prices are set by supply and demand. When more people want to buy than sell, prices rise. When more want to sell than buy, prices fall.

DID YOU KNOW? Over 5 billion shares are traded on US stock exchanges every single day.`,
        order: 2,
        xpReward: 50,
        estimatedMinutes: 5,
    },
    {
        moduleSlug: 'stocks-basics',
        slug: 'reading-stock-prices',
        title: 'Reading Stock Prices',
        content: `When you look up a stock, you see several important numbers:

Price: The current cost of one share.
Market Cap: Total value of all shares (price × total shares). This tells you the size of the company.
P/E Ratio: Price divided by earnings per share. A high P/E means investors expect strong future growth.
52-Week High/Low: The highest and lowest price the stock has traded at in the past year.
Volume: How many shares were traded today.

KEY CONCEPT: No single number tells you if a stock is a good investment. You need to look at the full picture.

DID YOU KNOW? Apple became the first company to reach a $1 trillion market cap in 2018, then $2 trillion in 2020, and $3 trillion in 2022.`,
        order: 3,
        xpReward: 50,
        estimatedMinutes: 5,
    },

    // ── BONDS BASICS ──────────────────────────
    {
        moduleSlug: 'bonds-basics',
        slug: 'what-is-a-bond',
        title: 'What Is a Bond?',
        content: `A bond is a loan you give to a company or government. In exchange, they promise to pay you regular interest payments and return your money at the end of a set period.

When you buy a bond, you are the lender. The bond issuer — a company, city, or government — is the borrower.

For example: A 10-year US Treasury bond with a 4% coupon rate means the government will pay you 4% of the bond's face value every year for 10 years, then return your original investment.

KEY CONCEPT: Bonds are generally safer than stocks but offer lower returns. They provide stability and predictable income.

DID YOU KNOW? The US government has never defaulted on its bonds. US Treasuries are considered the safest investment in the world.`,
        order: 1,
        xpReward: 50,
        estimatedMinutes: 5,
    },
    {
        moduleSlug: 'bonds-basics',
        slug: 'bond-vs-stock',
        title: 'Bonds vs Stocks',
        content: `Stocks and bonds are the two main building blocks of most investment portfolios. They behave very differently.

Stocks:
- Represent ownership in a company
- Higher potential returns
- Higher risk — prices can drop significantly
- No guaranteed payments

Bonds:
- Represent a loan to a company or government
- Lower potential returns
- Lower risk — you know exactly what you will receive
- Predictable interest payments

When stocks fall, bonds often hold steady or rise. This is why most investors hold both — they balance each other out.

KEY CONCEPT: Diversifying between stocks and bonds reduces the overall risk of your portfolio without eliminating returns.`,
        order: 2,
        xpReward: 50,
        estimatedMinutes: 5,
    },

    // ── RISK AND RETURN ───────────────────────
    {
        moduleSlug: 'risk-and-return',
        slug: 'understanding-risk',
        title: 'Understanding Risk',
        content: `In investing, risk means the possibility that your investment loses value. All investments carry some level of risk — even a savings account carries the risk of inflation eating away its value.

Types of risk:
- Market Risk: The overall market falls and most investments lose value
- Company Risk: A specific company performs poorly
- Inflation Risk: Your returns do not keep up with rising prices
- Liquidity Risk: You cannot sell your investment quickly when you need cash

KEY CONCEPT: Higher potential returns almost always come with higher risk. There is no free lunch in investing.

DID YOU KNOW? The stock market dropped over 50% during the 2008-2009 financial crisis — but fully recovered within 4 years.`,
        order: 1,
        xpReward: 50,
        estimatedMinutes: 5,
    },
    {
        moduleSlug: 'risk-and-return',
        slug: 'risk-tolerance',
        title: 'Your Risk Tolerance',
        content: `Risk tolerance is how much financial loss you can handle — both financially and emotionally — without making panic-driven decisions.

Two components of risk tolerance:
1. Ability to take risk: Based on your time horizon, income, and financial situation
2. Willingness to take risk: Based on your personality and how you react to losses

A young investor with a 30-year time horizon can afford to take more risk than a retiree who needs income now. But if that young investor cannot sleep when their portfolio drops 20%, they may need a more conservative approach.

KEY CONCEPT: The best portfolio is one you can stick with through both good times and bad times.

DID YOU KNOW? Studies show that investors who check their portfolios less frequently make better long-term decisions.`,
        order: 2,
        xpReward: 50,
        estimatedMinutes: 5,
    },

    // ══════════════ INTERMEDIATE LESSONS ══════════════
    {
        moduleSlug: 'asset-allocation',
        slug: 'what-is-asset-allocation',
        title: 'What Is Asset Allocation?',
        content: `Asset allocation is how you divide your money among the main asset classes: stocks, bonds, and cash. It is one of the most important decisions you make as an investor, because each asset class behaves differently.

Studies of professional portfolios suggest that the mix of asset classes explains more of a portfolio's long-term results than picking individual investments or timing the market.

For example, a 60/40 portfolio holds 60% in stocks and 40% in bonds. A 90/10 portfolio takes more risk for potential growth. A 30/70 portfolio is more conservative.

KEY CONCEPT: Mix, not prediction. You do not need to forecast the market to build a sound allocation.

DID YOU KNOW? The 60/40 portfolio has been a common starting point for investors for decades.`,
        order: 1,
        xpReward: 50,
        estimatedMinutes: 7,
    },
    {
        moduleSlug: 'asset-allocation',
        slug: 'stocks-bonds-and-cash',
        title: 'Stocks, Bonds, and Cash',
        content: `Each asset class plays a different role in your portfolio.

- Stocks: The growth engine. Higher long-term returns, but larger short-term swings
- Bonds: The stabilizer. Regular income and smaller price changes
- Cash: The safety net. Easy to access and stable, but it may not keep up with inflation

When stocks fall, bonds and cash often hold their value better. That cushion helps investors stay calm and avoid selling at the worst time.

A common rule of thumb is to subtract your age from 110 to estimate a stock percentage. A 30-year-old would hold about 80% in stocks. It is only a starting point, not a rule.

KEY CONCEPT: Each asset class has a job. A good allocation uses all of them.`,
        order: 2,
        xpReward: 50,
        estimatedMinutes: 7,
    },
    {
        moduleSlug: 'asset-allocation',
        slug: 'matching-allocation-to-goals',
        title: 'Matching Allocation to Your Goals',
        content: `The right allocation depends on what the money is for and when you will need it.

- Retirement in 30 years: A long time horizon allows more stocks because there is time to recover from downturns
- A home down payment in 3 years: Favor bonds and cash because you cannot afford a large drop
- Retirement next year: Focus on stability and income

Your own comfort matters too. An allocation that makes you panic during a drop is the wrong allocation, even if it looks good on paper.

Many investors use separate allocations for separate goals instead of one mix for everything.

KEY CONCEPT: Let your goals and timeline set your allocation, not the headlines.`,
        order: 3,
        xpReward: 50,
        estimatedMinutes: 7,
    },
    {
        moduleSlug: 'etfs-and-mutual-funds',
        slug: 'what-is-a-mutual-fund',
        title: 'What Is a Mutual Fund?',
        content: `A mutual fund pools money from many investors and uses it to buy a collection of stocks, bonds, or other assets. A professional manager decides what the fund holds.

When you invest, you buy shares of the fund. Each share represents a small slice of every holding inside it.

Mutual funds are priced once per day, after the market closes. This price is called the net asset value, or NAV. Many funds require a minimum initial investment.

Benefits: instant diversification and professional management. Costs: management fees, called the expense ratio, which are taken from the fund every year.

KEY CONCEPT: A mutual fund lets you own many investments with a single purchase.

DID YOU KNOW? The first US mutual fund was created in 1924.`,
        order: 1,
        xpReward: 50,
        estimatedMinutes: 7,
    },
    {
        moduleSlug: 'etfs-and-mutual-funds',
        slug: 'what-is-an-etf',
        title: 'What Is an ETF?',
        content: `An exchange-traded fund, or ETF, is also a basket of investments, but it trades on a stock exchange throughout the day, just like a single stock.

Most ETFs track an index. For example, an S&P 500 ETF holds the same companies as the S&P 500 index in similar proportions.

- You can buy or sell at any time during market hours
- Prices change all day with supply and demand
- Many ETFs have no minimum investment beyond the price of one share
- Index ETFs usually have very low fees

KEY CONCEPT: An ETF gives you diversification with the flexibility of trading like a stock.

DID YOU KNOW? The first US ETF, which tracks the S&P 500, launched in 1993.`,
        order: 2,
        xpReward: 50,
        estimatedMinutes: 7,
    },
    {
        moduleSlug: 'etfs-and-mutual-funds',
        slug: 'etf-vs-mutual-fund-costs',
        title: 'ETFs vs Mutual Funds: Costs',
        content: `ETFs and mutual funds can hold the same investments, so the main differences are cost, trading, and management style.

The expense ratio is the yearly fee as a percentage of your investment. On $10,000, a 0.05% fee costs $5 a year, while a 1% fee costs $100 a year.

Active funds try to beat the market and usually charge more. Passive index funds simply match the market and usually charge less. Over long periods, many active funds have struggled to beat their index after fees.

KEY CONCEPT: Fees compound just like returns do. A small difference in cost becomes a large difference over decades.

DID YOU KNOW? Index funds were first offered to individual investors in 1976.`,
        order: 3,
        xpReward: 50,
        estimatedMinutes: 7,
    },
    {
        moduleSlug: 'market-cycles',
        slug: 'bull-and-bear-markets',
        title: 'Bull and Bear Markets',
        content: `Markets move in long swings. A bull market is a period of rising prices, and a bear market is a period of falling prices.

A common definition says a bear market is a drop of 20% or more from a recent high. A bull market is a rise of 20% or more from a recent low. Markets can also move sideways for long periods without a clear direction.

- Bull markets: optimism, rising prices, a growing economy
- Bear markets: pessimism, falling prices, often a slowing economy
- Sideways markets: prices stay within a range

KEY CONCEPT: Both bull and bear markets are normal. Neither lasts forever.

DID YOU KNOW? Bear markets have generally been shorter than bull markets in the US stock market.`,
        order: 1,
        xpReward: 50,
        estimatedMinutes: 7,
    },
    {
        moduleSlug: 'market-cycles',
        slug: 'phases-of-a-market-cycle',
        title: 'Phases of a Market Cycle',
        content: `The economy and markets tend to move through four phases, over and over.

1. Expansion: The economy grows, companies earn more, and stock prices rise
2. Peak: Growth slows and valuations look stretched
3. Contraction: The economy shrinks or slows and prices fall
4. Trough: Pessimism is at its highest and the economy begins to recover

The phases do not follow a fixed schedule. Cycles can last a few years or more than a decade, and no one can predict exactly when one phase ends.

Stock markets often turn before the economy does, because investors price in what they expect to happen next.

KEY CONCEPT: Cycles are easy to describe in hindsight and very hard to time in real time.`,
        order: 2,
        xpReward: 50,
        estimatedMinutes: 7,
    },
    {
        moduleSlug: 'market-cycles',
        slug: 'investing-through-cycles',
        title: 'Investing Through Cycles',
        content: `Trying to sell at the peak and buy at the trough sounds smart, but it is extremely difficult. Even professionals rarely get both right.

A simpler approach is to stay invested and invest regularly. Dollar-cost averaging means investing a fixed amount on a regular schedule, such as $200 every month. When prices are low you buy more shares, and when prices are high you buy fewer.

The biggest risk during a downturn is often emotional: selling after prices have already fallen and missing the recovery.

KEY CONCEPT: Time in the market beats timing the market.

DID YOU KNOW? Some of the market's best days have happened during or right after its worst periods.`,
        order: 3,
        xpReward: 50,
        estimatedMinutes: 7,
    },
    {
        moduleSlug: 'diversification',
        slug: 'what-is-diversification',
        title: 'What Is Diversification?',
        content: `Diversification means spreading your money across many investments so that no single one can seriously hurt you. It is the idea behind the saying, do not put all your eggs in one basket.

You can diversify across:
- Companies: own many stocks, not one
- Sectors: technology, healthcare, energy, and more
- Regions: the US and international markets
- Asset classes: stocks, bonds, and cash

For example, if you hold 10 stocks in equal amounts and one falls 50%, your total portfolio drops only 5%. If you hold just one stock, you lose 50%.

KEY CONCEPT: Diversification reduces the damage any single investment can do.`,
        order: 1,
        xpReward: 50,
        estimatedMinutes: 7,
    },
    {
        moduleSlug: 'diversification',
        slug: 'correlation-basics',
        title: 'Correlation Basics',
        content: `Correlation measures how two investments move relative to each other, on a scale from -1 to +1.

- +1: They move together perfectly
- 0: Their moves are unrelated
- -1: They move in opposite directions

Diversification works best when you combine investments with low correlation. If one falls, the other may hold steady or rise.

Be aware that correlations change. During severe market stress, many investments fall together, and diversification helps less than expected for a time.

KEY CONCEPT: Owning many investments is not enough. They need to behave differently from one another.

DID YOU KNOW? Owning two stocks in the same industry usually adds much less diversification than owning a stock and a bond.`,
        order: 2,
        xpReward: 50,
        estimatedMinutes: 7,
    },
    {
        moduleSlug: 'diversification',
        slug: 'what-diversification-cannot-do',
        title: 'What Diversification Cannot Do',
        content: `Diversification is powerful, but it has limits.

It reduces company-specific risk, such as one business failing or one scandal. This is sometimes called unsystematic risk. It cannot remove market risk, which is the risk that the whole market falls. This is called systematic risk.

You can also overdo it. Owning dozens of overlapping funds adds cost and complexity without much extra protection. Investors sometimes call this diworsification.

Diversification does not guarantee a profit or protect against all losses. It improves the odds of a smoother journey.

KEY CONCEPT: Diversification lowers the risk of a single failure, not the risk of the market itself.`,
        order: 3,
        xpReward: 50,
        estimatedMinutes: 7,
    },
    {
        moduleSlug: 'rebalancing',
        slug: 'what-is-rebalancing',
        title: 'What Is Rebalancing?',
        content: `Over time, your investments grow at different rates, and your allocation drifts away from your plan.

Suppose you start with 60% stocks and 40% bonds. After a strong year for stocks, you may hold 70% stocks and 30% bonds. Your portfolio is now riskier than you intended.

Rebalancing means selling some of what has grown and buying more of what has lagged to return to your target. In this example, you would sell some stocks and buy bonds until you are back at 60/40.

KEY CONCEPT: Rebalancing keeps your risk level where you chose it. It naturally encourages selling high and buying low.`,
        order: 1,
        xpReward: 50,
        estimatedMinutes: 7,
    },
    {
        moduleSlug: 'rebalancing',
        slug: 'rebalancing-methods',
        title: 'Rebalancing Methods',
        content: `There are three common ways to decide when to rebalance.

- Calendar: Check once or twice a year and rebalance on a fixed date
- Threshold: Rebalance when an asset class drifts by a set amount, such as 5 percentage points from its target
- Cash flow: Direct new contributions to the asset class that is below target, so you may not need to sell anything

None of the methods is clearly the best. What matters is picking a rule and following it, so emotions do not decide for you.

KEY CONCEPT: A simple rule you actually follow beats a perfect rule you ignore.

DID YOU KNOW? Many investors choose a yearly rebalance because it is simple and keeps trading costs low.`,
        order: 2,
        xpReward: 50,
        estimatedMinutes: 7,
    },
    {
        moduleSlug: 'rebalancing',
        slug: 'rebalancing-costs-and-taxes',
        title: 'Rebalancing Costs and Taxes',
        content: `Rebalancing is not free. Selling can trigger costs and taxes, so it pays to be thoughtful.

- Trading costs: Some brokers charge fees or spreads on trades
- Taxes: In a regular taxable account, selling an investment at a profit can create a capital gains tax bill
- Tax-advantaged accounts: Rebalancing inside accounts such as an IRA or 401(k) usually does not create an immediate tax bill

To reduce costs, use new contributions to rebalance, rebalance in tax-advantaged accounts first, and avoid rebalancing too often.

This is general education and not tax advice. Rules differ by country and change over time.

KEY CONCEPT: Rebalance enough to control risk, but not so often that costs eat the benefit.`,
        order: 3,
        xpReward: 50,
        estimatedMinutes: 7,
    },

    // ══════════════ ADVANCED LESSONS ══════════════
    {
        moduleSlug: 'portfolio-construction',
        slug: 'core-and-satellite',
        title: 'Core and Satellite Portfolios',
        content: `Core-and-satellite is a popular way to build a portfolio with structure.

The core is the foundation, often 70% to 90% of the portfolio. It usually holds low-cost, broadly diversified index funds that capture the market's return.

The satellites are smaller positions, often 10% to 30%, that aim to add extra return or express a view. They might include a sector fund, a theme, or individual stocks.

This structure keeps most of your money in a reliable base while limiting the damage if a satellite idea does not work out.

KEY CONCEPT: Keep the core boring and diversified. Limit the risk you take on ideas to a size you can afford to be wrong about.`,
        order: 1,
        xpReward: 50,
        estimatedMinutes: 8,
    },
    {
        moduleSlug: 'portfolio-construction',
        slug: 'risk-adjusted-returns',
        title: 'Risk-Adjusted Returns',
        content: `A higher return is not always better if it came with much more risk. Risk-adjusted measures help you compare investments fairly.

Standard deviation measures how much returns swing around their average. A higher number means more volatility.

The Sharpe ratio compares return above the risk-free rate to volatility:

Sharpe ratio = (portfolio return - risk-free return) / standard deviation

For example, a portfolio returns 9% when the risk-free rate is 3%, with a standard deviation of 12%. Its Sharpe ratio is (9 - 3) / 12 = 0.5.

A higher Sharpe ratio means more return for each unit of risk.

KEY CONCEPT: Judge returns by the risk taken to earn them.`,
        order: 2,
        xpReward: 50,
        estimatedMinutes: 8,
    },
    {
        moduleSlug: 'portfolio-construction',
        slug: 'the-efficient-frontier',
        title: 'The Efficient Frontier',
        content: `In 1952, economist Harry Markowitz showed that investors should look at a portfolio as a whole, not one investment at a time. This idea is called Modern Portfolio Theory.

The efficient frontier is a curve showing, for each level of risk, the portfolio with the highest expected return. Portfolios on the curve are efficient. Portfolios below it take more risk than needed for the return they offer.

The lesson is that combining investments that do not move together can lower risk without lowering expected return.

The model relies on estimates of returns and risk, and those estimates can be wrong. Treat it as a way of thinking, not an exact answer.

KEY CONCEPT: Diversification is often called the only free lunch in investing.

DID YOU KNOW? Markowitz received the Nobel Prize in Economics in 1990 for this work.`,
        order: 3,
        xpReward: 50,
        estimatedMinutes: 8,
    },
    {
        moduleSlug: 'valuation-basics',
        slug: 'price-vs-value',
        title: 'Price vs Value',
        content: `Price is what you pay for an investment today. Value is what it is actually worth based on the business behind it. They are not always the same.

When price is below value, an investment may be undervalued. When price is above value, it may be overvalued. Markets are driven by emotion in the short term, so price can swing far from value.

Value investors try to buy good businesses at prices below their estimated worth. Growth investors accept higher prices for companies they expect to grow quickly.

A great company can be a poor investment if you pay too much for it.

KEY CONCEPT: A good company and a good price are two different questions.`,
        order: 1,
        xpReward: 50,
        estimatedMinutes: 8,
    },
    {
        moduleSlug: 'valuation-basics',
        slug: 'valuation-ratios',
        title: 'Valuation Ratios',
        content: `Ratios make it easier to compare companies of different sizes.

- Price-to-earnings (P/E): Share price divided by earnings per share. A $50 stock earning $2.50 per share has a P/E of 20
- Price-to-book (P/B): Share price compared to the company's net assets per share
- Price-to-sales (P/S): Market value compared to revenue, useful when profits are small
- Dividend yield: Annual dividend divided by share price

A ratio only means something in context. Compare it with the company's own history and with similar companies in the same industry.

KEY CONCEPT: No single ratio tells the whole story. Use several, and compare like with like.

DID YOU KNOW? Average P/E ratios differ widely between industries, so a P/E that looks high in one sector may be normal in another.`,
        order: 2,
        xpReward: 50,
        estimatedMinutes: 8,
    },
    {
        moduleSlug: 'valuation-basics',
        slug: 'intrinsic-value-and-dcf',
        title: 'Intrinsic Value and DCF',
        content: `A discounted cash flow, or DCF, model estimates what a business is worth today based on the cash it is expected to produce in the future.

Money in the future is worth less than money today, so future cash is discounted back to the present.

Present value = future value / (1 + r)^n

For example, $1,000 received in 3 years, discounted at 8% per year, is worth about $794 today.

The result depends heavily on the growth and discount rates you assume, and small changes can swing the answer a lot. That is why investors look for a margin of safety: buying at a price well below their estimate of value, to protect against errors.

KEY CONCEPT: Valuation is an estimate, not a fact. A margin of safety protects you when the estimate is wrong.`,
        order: 3,
        xpReward: 50,
        estimatedMinutes: 8,
    },
    {
        moduleSlug: 'technical-analysis',
        slug: 'what-is-technical-analysis',
        title: 'What Is Technical Analysis?',
        content: `Technical analysis studies price and trading volume to find patterns that may suggest where a price could go next. Fundamental analysis, by contrast, studies a company's business, earnings, and finances.

Technical analysts believe that:
- Prices reflect all available information
- Prices move in trends
- Patterns tend to repeat because human behavior repeats

Critics argue that past prices cannot reliably predict the future, and that patterns are often visible only in hindsight. Research on the effectiveness of technical analysis is mixed.

Many investors use technical analysis as one input, for example to help decide when to enter or exit a position, rather than as a complete strategy.

KEY CONCEPT: Technical analysis reads market behavior. It does not predict it with certainty.`,
        order: 1,
        xpReward: 50,
        estimatedMinutes: 8,
    },
    {
        moduleSlug: 'technical-analysis',
        slug: 'support-resistance-and-trends',
        title: 'Support, Resistance, and Trends',
        content: `Charts show a stock's price over time. A few simple ideas help you read them.

- Trend: An uptrend is a series of higher highs and higher lows. A downtrend is a series of lower highs and lower lows
- Support: A price level where buyers have often stepped in, stopping a fall
- Resistance: A price level where sellers have often appeared, stopping a rise

When a price moves beyond resistance or below support, it is called a breakout or a breakdown. Some traders see this as a sign that the trend may continue.

These levels are zones, not exact lines, and they do not always hold.

KEY CONCEPT: Trends and key price levels show where buyers and sellers have acted before.`,
        order: 2,
        xpReward: 50,
        estimatedMinutes: 8,
    },
    {
        moduleSlug: 'technical-analysis',
        slug: 'moving-averages-and-volume',
        title: 'Moving Averages and Volume',
        content: `A moving average smooths out price swings by averaging the closing price over a set number of days.

- 50-day moving average: A view of the medium-term trend
- 200-day moving average: A view of the long-term trend

When the 50-day average crosses above the 200-day average, it is called a golden cross. When it crosses below, it is called a death cross. Traders watch these as possible trend signals.

Volume is the number of shares traded. A price move on high volume is generally seen as more meaningful than the same move on low volume.

Moving averages are based on past prices, so they lag. They confirm a trend after it has started rather than predicting it.

KEY CONCEPT: Indicators summarize the past. Use them as a guide, not a guarantee.`,
        order: 3,
        xpReward: 50,
        estimatedMinutes: 8,
    },
    {
        moduleSlug: 'risk-management',
        slug: 'position-sizing',
        title: 'Position Sizing',
        content: `Position sizing means deciding how much of your portfolio to put in any one investment. It is one of the most effective risk tools.

If one stock is 50% of your portfolio and it falls 40%, your portfolio drops 20% from that stock alone. If the same stock is 5% of your portfolio, the same fall costs you only 2%.

Many investors set a maximum size for any single holding, such as 5% of the portfolio, and a smaller limit for riskier ideas.

The key question is not how much you hope to gain. It is how much you can lose without damaging your plans.

KEY CONCEPT: Size every position so that being wrong is survivable.`,
        order: 1,
        xpReward: 50,
        estimatedMinutes: 8,
    },
    {
        moduleSlug: 'risk-management',
        slug: 'stop-losses-and-hedging',
        title: 'Stop-Losses and Hedging',
        content: `Investors use a few tools to limit downside risk.

A stop-loss order tells your broker to sell an investment automatically if the price falls to a level you set. It enforces discipline, but it has limits. In a fast market the price can gap past your level, and you may sell for less than expected. A normal dip can also trigger a sale right before a recovery.

Hedging means taking a second position that is expected to gain when your main investment loses. Put options are a common example. They work like insurance, and like insurance, they have a cost.

Holding bonds or cash is a simpler form of protection, because they often fall less than stocks.

KEY CONCEPT: Every form of protection has a cost. Decide how much insurance is worth paying for.`,
        order: 2,
        xpReward: 50,
        estimatedMinutes: 8,
    },
    {
        moduleSlug: 'risk-management',
        slug: 'drawdowns-and-recovery',
        title: 'Drawdowns and Recovery',
        content: `A drawdown is the fall from a portfolio's peak to its lowest point before it recovers. Large drawdowns are especially dangerous because of simple math.

Required gain to recover = loss / (1 - loss)

- A 10% loss needs about an 11% gain to recover
- A 20% loss needs a 25% gain
- A 50% loss needs a 100% gain

Losses are harder to recover from than they look. Because the gain applies to a smaller balance, a deep drawdown can take years to repair.

This is why limiting large losses matters as much as seeking gains.

KEY CONCEPT: Protecting against big losses makes it easier to compound over the long run.`,
        order: 3,
        xpReward: 50,
        estimatedMinutes: 8,
    },
    {
        moduleSlug: 'macro-influence',
        slug: 'interest-rates-and-markets',
        title: 'Interest Rates and Markets',
        content: `Interest rates are one of the strongest forces in financial markets. In the US, the Federal Reserve sets a target for the federal funds rate, which influences borrowing costs across the economy.

- Higher rates: Borrowing costs rise, growth can slow, and savings accounts pay more
- Lower rates: Borrowing becomes cheaper, and spending and investment tend to rise

Bond prices move in the opposite direction from interest rates. If rates rise, existing bonds that pay lower rates become less attractive, so their prices fall.

Higher rates can also pressure stock valuations, because future profits are worth less when discounted at a higher rate, as you saw in the valuation lessons.

KEY CONCEPT: Interest rates act like gravity on asset prices. When rates rise, valuations feel the pull.`,
        order: 1,
        xpReward: 50,
        estimatedMinutes: 8,
    },
    {
        moduleSlug: 'macro-influence',
        slug: 'inflation-and-markets',
        title: 'Inflation and Markets',
        content: `Inflation is the rate at which prices rise across the economy. In the US it is commonly tracked with the Consumer Price Index, or CPI.

The Federal Reserve aims for inflation of about 2% per year. When inflation runs much higher, the central bank tends to raise interest rates to cool the economy.

Inflation affects investments differently:
- Cash and many bonds lose purchasing power
- Stocks can offset inflation if companies raise their prices
- Treasury Inflation-Protected Securities, or TIPS, adjust their value with inflation

Unexpected inflation is usually harder on markets than inflation that investors already expected.

KEY CONCEPT: Real returns matter. A 5% return in a year with 3% inflation is a real return of only about 2%.`,
        order: 2,
        xpReward: 50,
        estimatedMinutes: 8,
    },
    {
        moduleSlug: 'macro-influence',
        slug: 'reading-economic-indicators',
        title: 'Reading Economic Indicators',
        content: `Economic indicators give clues about the health of the economy. Investors follow them closely.

- GDP: The total value of goods and services produced. Two straight quarters of decline is a common rule of thumb for a recession
- Unemployment rate: The share of people looking for work who cannot find it
- CPI: A measure of inflation
- Manufacturing and services surveys: Early signals of business activity

Indicators are leading, coincident, or lagging. Leading indicators, like new orders, change before the economy does. Lagging indicators, like unemployment, change after.

When short-term bond yields rise above long-term yields, called an inverted yield curve, it has often preceded recessions in the past, though the timing varies.

KEY CONCEPT: Markets move on expectations. A good report can still send prices down if it was not as good as expected.`,
        order: 3,
        xpReward: 50,
        estimatedMinutes: 8,
    },

    // ══════════════ EXPERT LESSONS ══════════════
    {
        moduleSlug: 'behavioral-finance',
        slug: 'cognitive-biases',
        title: 'Cognitive Biases',
        content: `Investors are human, and human minds take predictable shortcuts. These are called cognitive biases.

- Loss aversion: Losses feel roughly twice as painful as equal gains feel good, so people hold losers too long and sell winners too early
- Overconfidence: Believing you know more than you do, which can lead to too much trading
- Confirmation bias: Seeking information that supports what you already believe
- Anchoring: Fixating on a number, such as the price you paid

Psychologists Daniel Kahneman and Amos Tversky introduced prospect theory in 1979 to explain how people really make choices under risk. Kahneman later won the Nobel Prize in Economics in 2002.

KEY CONCEPT: Knowing your biases will not remove them, but it helps you build rules that protect you from them.`,
        order: 1,
        xpReward: 50,
        estimatedMinutes: 10,
    },
    {
        moduleSlug: 'behavioral-finance',
        slug: 'herd-behavior-and-bubbles',
        title: 'Herd Behavior and Bubbles',
        content: `People are comfortable following the crowd. In markets, this herd behavior and the fear of missing out can push prices far above or below value.

A bubble forms when prices rise well beyond what the underlying value supports, driven by excitement and by rising prices themselves. Eventually, the bubble bursts.

The dot-com bubble is a famous example. The Nasdaq Composite peaked in March 2000 and then fell by roughly 78% by October 2002, as many internet companies with no profits collapsed.

Warning signs often include stories that this time is different, rapid price increases, and new investors rushing in.

KEY CONCEPT: When everyone agrees, be careful. The crowd is often most confident near the top.`,
        order: 2,
        xpReward: 50,
        estimatedMinutes: 10,
    },
    {
        moduleSlug: 'behavioral-finance',
        slug: 'building-investing-discipline',
        title: 'Building Investing Discipline',
        content: `Good investors do not rely on willpower alone. They build systems that make the right behavior automatic.

- Write a plan: Record your goals, allocation, and rules for buying and selling before the market gets stressful
- Automate: Schedule regular contributions so you invest without having to decide each time
- Use checklists: Before any big decision, check it against your plan
- Set review dates: Check your portfolio at planned times, not whenever the news is scary
- Wait before acting: Add a cooling-off period, such as 48 hours, before making large changes

The aim is to make the plan, not your emotions, the decision-maker.

KEY CONCEPT: Decide in calm conditions, then follow the plan in stormy ones.`,
        order: 3,
        xpReward: 50,
        estimatedMinutes: 10,
    },
    {
        moduleSlug: 'institutional-thinking',
        slug: 'how-institutions-invest',
        title: 'How Institutions Invest',
        content: `Institutions such as pension funds, university endowments, and sovereign wealth funds manage enormous sums over very long periods. Their approach offers lessons for individuals.

- Long time horizons: They plan for decades, so short-term swings matter less
- A written policy: A formal document sets the target allocation, risk limits, and rebalancing rules
- Broad diversification: They spread across stocks, bonds, real assets, and private investments
- Governance: A committee oversees decisions, so no single person can act on impulse

The lesson for individual investors is not to copy their holdings. Many institutional assets are not available to most people. The lesson is to copy their process.

KEY CONCEPT: Institutions succeed more through structure and discipline than through clever predictions.`,
        order: 1,
        xpReward: 50,
        estimatedMinutes: 10,
    },
    {
        moduleSlug: 'institutional-thinking',
        slug: 'benchmarks-and-attribution',
        title: 'Benchmarks and Attribution',
        content: `To judge a portfolio, you must compare it with something. That comparison point is a benchmark, such as the S&P 500 for a US stock portfolio.

- Alpha: Return above what the benchmark's risk would predict
- Beta: How sensitive the portfolio is to the market. A beta of 1.2 means it tends to rise or fall 20% more than the market
- Tracking error: How far the portfolio's returns differ from the benchmark

Performance attribution breaks results into sources. Did you beat the benchmark because of your allocation between asset classes, or because of the individual investments you chose? Knowing the source tells you whether skill, or just luck, drove the result.

KEY CONCEPT: A return only means something when compared with the right benchmark and the risk taken.`,
        order: 2,
        xpReward: 50,
        estimatedMinutes: 10,
    },
    {
        moduleSlug: 'institutional-thinking',
        slug: 'liquidity-and-alternatives',
        title: 'Liquidity and Alternatives',
        content: `Alternative investments include private equity, real estate, hedge funds, and commodities. Institutions use them to diversify beyond stocks and bonds.

Liquidity is how quickly you can turn an investment into cash at a fair price. Stocks are very liquid. Many alternatives are not, and money may be locked up for years.

In return, investors sometimes expect an illiquidity premium, which is extra return for accepting less liquidity. Alternatives also often charge higher fees and can be hard to value.

For most individual investors, the key is to never put money you may need soon into an investment you cannot sell easily.

KEY CONCEPT: Illiquid does not mean better. Ask what you are paid for locking your money away.

DID YOU KNOW? Some private funds have historically charged an annual fee of 2% plus 20% of profits.`,
        order: 3,
        xpReward: 50,
        estimatedMinutes: 10,
    },
    {
        moduleSlug: 'stress-testing',
        slug: 'what-is-stress-testing',
        title: 'What Is Stress Testing?',
        content: `A stress test asks, what would happen to my portfolio if something went badly wrong? Instead of predicting what will happen, you try out difficult scenarios.

A simple example: suppose stocks fall 30% and bonds fall 5%. A portfolio with 60% stocks and 40% bonds would lose (0.6 x 30%) + (0.4 x 5%) = 18% + 2% = 20%.

Seeing that number in advance is valuable. If a 20% loss would make you sell in panic or delay a goal, your portfolio may be taking too much risk.

Stress tests can include falling stock prices, rising interest rates, rising inflation, or a combination.

KEY CONCEPT: Know your worst plausible loss before the market shows it to you.`,
        order: 1,
        xpReward: 50,
        estimatedMinutes: 10,
    },
    {
        moduleSlug: 'stress-testing',
        slug: 'learning-from-historical-crises',
        title: 'Learning From Historical Crises',
        content: `Past crises show how portfolios can behave under stress. Some well-known examples are:

- 2000 to 2002: The dot-com bust. The Nasdaq fell roughly 78%
- 2007 to 2009: The financial crisis. The S&P 500 fell about 57% from peak to trough
- 2020: The pandemic crash. The S&P 500 fell about 34% in just over a month, then recovered quickly

Each crisis had different causes, but common patterns appeared. Correlations rose, liquidity dried up, and investors who sold at the bottom locked in their losses.

History never repeats exactly, so use it to test your portfolio, not to forecast.

KEY CONCEPT: The next crisis will look different, but how people react to it will look familiar.`,
        order: 2,
        xpReward: 50,
        estimatedMinutes: 10,
    },
    {
        moduleSlug: 'stress-testing',
        slug: 'building-resilience',
        title: 'Building Resilience',
        content: `Resilience means being able to take a hit without being forced to change your plan.

- Keep a cash reserve: An emergency fund and some safe assets mean you will not have to sell investments at a low
- Diversify across risks: Combine assets that react differently to growth, inflation, and rates
- Avoid leverage: Borrowed money can force you to sell at the worst time
- Follow rebalancing rules: They push you to buy when prices are low

Be aware of sequence-of-returns risk. This is the risk that a market drop early in retirement, when you are withdrawing money, does far more damage than the same drop later.

KEY CONCEPT: A resilient portfolio is one you can hold through the worst times.`,
        order: 3,
        xpReward: 50,
        estimatedMinutes: 10,
    },
    {
        moduleSlug: 'tax-awareness',
        slug: 'capital-gains-basics',
        title: 'Capital Gains Basics',
        content: `When you sell an investment for more than you paid, the profit is a capital gain, and it may be taxed. How long you held it matters.

- Short-term gains: Investments held one year or less are generally taxed at your ordinary income rate
- Long-term gains: Investments held more than one year are generally taxed at lower rates in the US

Dividends can also be taxed, and qualified dividends often receive lower rates.

Because taxes reduce what you keep, holding investments longer and trading less often can improve your after-tax result.

This is general education and not tax advice. Tax rules vary by country and change over time, so check current rules or ask a qualified professional.

KEY CONCEPT: What matters is what you keep after taxes, not just what you earn.`,
        order: 1,
        xpReward: 50,
        estimatedMinutes: 10,
    },
    {
        moduleSlug: 'tax-awareness',
        slug: 'tax-advantaged-accounts',
        title: 'Tax-Advantaged Accounts',
        content: `Many countries offer accounts that give tax benefits for investing. In the US, common examples are the 401(k) and the IRA.

- Traditional accounts: Contributions may reduce your taxable income now, and withdrawals in retirement are taxed
- Roth accounts: You contribute after-tax money, and qualified withdrawals in retirement are generally tax-free
- Employer match: Some employers add money to your 401(k) when you contribute, which is an immediate return on your money

These accounts have rules about contribution limits and early withdrawals, and the limits change over time.

This is general education and not tax advice.

KEY CONCEPT: Use tax-advantaged accounts where you can. The tax savings compound along with your investments.`,
        order: 2,
        xpReward: 50,
        estimatedMinutes: 10,
    },
    {
        moduleSlug: 'tax-awareness',
        slug: 'tax-loss-harvesting-and-location',
        title: 'Tax-Loss Harvesting and Asset Location',
        content: `Two strategies help you keep more of your returns.

Tax-loss harvesting means selling an investment at a loss to offset capital gains elsewhere, which can lower your tax bill. In the US, the wash-sale rule disallows the loss if you buy the same or a substantially identical investment within 30 days before or after the sale.

Asset location means placing investments in the account type that suits them. Investments that generate a lot of taxable income, such as bonds, are often held in tax-advantaged accounts. Investments that are taxed more lightly, such as broad stock index funds, can be held in taxable accounts.

This is general education and not tax advice.

KEY CONCEPT: Where you hold an investment can matter almost as much as what you hold.`,
        order: 3,
        xpReward: 50,
        estimatedMinutes: 10,
    },
    {
        moduleSlug: 'long-term-strategy',
        slug: 'investment-policy-statement',
        title: 'Your Investment Policy Statement',
        content: `An investment policy statement, or IPS, is a short written plan that guides every decision you make. Institutions use them, and individuals can too.

A good IPS includes:
- Your goals and timeline
- Your risk tolerance and capacity for loss
- Your target allocation and allowed ranges
- Your rules for rebalancing and contributions
- What you will do when markets fall sharply

Writing it down while you are calm gives you something to rely on when markets are not. When you feel the urge to react, read your policy first.

KEY CONCEPT: A written plan turns emotional decisions into rule-based ones.`,
        order: 1,
        xpReward: 50,
        estimatedMinutes: 10,
    },
    {
        moduleSlug: 'long-term-strategy',
        slug: 'planning-for-withdrawals',
        title: 'Planning for Withdrawals',
        content: `Eventually, investing shifts from building wealth to spending it. This stage needs its own plan.

A well-known rule of thumb is the 4% rule. It suggests withdrawing about 4% of your portfolio in the first year of retirement and adjusting for inflation afterward. On a $1,000,000 portfolio, that is $40,000 in the first year.

The rule came from historical US research in the 1990s and is a starting point, not a guarantee. Longer retirements, lower expected returns, or a market drop early in retirement may call for a lower rate.

Flexibility helps. Being willing to spend less after a bad year can make a portfolio last much longer.

KEY CONCEPT: Withdrawal plans should be flexible, because markets are not.`,
        order: 2,
        xpReward: 50,
        estimatedMinutes: 10,
    },
    {
        moduleSlug: 'long-term-strategy',
        slug: 'staying-the-course',
        title: 'Staying the Course',
        content: `The best long-term strategy is usually simple, and the hard part is sticking with it.

- Keep costs low: Fees are certain, while returns are not
- Stay diversified: Own a mix that you can hold through any market
- Rebalance by rule: Keep your risk where you chose it
- Review on a schedule: Update your plan when your life changes, not when the headlines change
- Keep learning: The more you understand, the less the news can scare you

Congratulations on completing the Expert level. You now understand how markets work, how to manage risk, and how to think about your own behavior, which is often the biggest factor of all.

KEY CONCEPT: Success in investing comes from process and patience, not prediction.`,
        order: 3,
        xpReward: 50,
        estimatedMinutes: 10,
    },

    // ══════════════ MASTER LESSONS ══════════════
    {
        moduleSlug: 'financial-statement-analysis',
        slug: 'the-three-statements',
        title: 'The Three Financial Statements',
        content: `Every public company reports three core financial statements. Together they tell the full story.

- Income statement: Revenue, expenses, and net income over a period of time
- Balance sheet: What the company owns (assets), what it owes (liabilities), and what is left for owners (equity) at a single point in time. Assets always equal liabilities plus equity
- Cash flow statement: Where cash actually came from and went, split into operating, investing, and financing activities

The statements are linked. Net income flows into retained earnings on the balance sheet. The cash flow statement then reconciles net income to the actual change in cash.

Under accrual accounting, revenue is recorded when it is earned, even if the cash has not arrived yet. That is why a company can report a profit and still run short of cash.

KEY CONCEPT: Profit is an accounting opinion. Cash is a fact. Read all three statements together.`,
        order: 1,
        xpReward: 50,
        estimatedMinutes: 9,
    },
    {
        moduleSlug: 'financial-statement-analysis',
        slug: 'profitability-and-dupont',
        title: 'Profitability and the DuPont Framework',
        content: `Margins show how much of each dollar of sales turns into profit: gross margin, operating margin, and net margin.

Return on equity, or ROE, is net income divided by shareholders' equity. The DuPont framework breaks it into three parts:

ROE = net margin x asset turnover x equity multiplier

- Net margin: Profit per dollar of sales
- Asset turnover: Sales generated per dollar of assets
- Equity multiplier: Assets divided by equity, a measure of leverage

For example, a net margin of 10%, asset turnover of 0.8, and an equity multiplier of 2.5 gives an ROE of 0.10 x 0.8 x 2.5 = 20%.

The breakdown reveals the source. Two companies can have the same ROE, but one earns it through operations and the other through heavy debt.

KEY CONCEPT: High ROE is only impressive when it comes from margins and efficiency, not from leverage.`,
        order: 2,
        xpReward: 50,
        estimatedMinutes: 9,
    },
    {
        moduleSlug: 'financial-statement-analysis',
        slug: 'free-cash-flow-and-earnings-quality',
        title: 'Free Cash Flow and Earnings Quality',
        content: `Free cash flow, or FCF, is the cash a business generates after maintaining and growing its asset base.

FCF = operating cash flow - capital expenditures

If operating cash flow is $500 million and capital expenditures are $200 million, free cash flow is $300 million. This is the money available for dividends, buybacks, debt repayment, or acquisitions.

Earnings quality asks whether reported profit is backed by cash. Warning signs include:
- Net income rising while operating cash flow falls
- Receivables growing much faster than sales
- Frequent one-time charges that seem to repeat
- Heavy reliance on adjusted, non-GAAP figures

None of these proves wrongdoing, but each is a reason to dig deeper.

KEY CONCEPT: Earnings can be shaped by accounting choices. Cash flow is much harder to disguise.`,
        order: 3,
        xpReward: 50,
        estimatedMinutes: 9,
    },
    {
        moduleSlug: 'financial-statement-analysis',
        slug: 'leverage-and-liquidity-ratios',
        title: 'Leverage and Liquidity Ratios',
        content: `Ratios help you judge whether a company can survive hard times.

Liquidity ratios:
- Current ratio: Current assets divided by current liabilities
- Quick ratio: Like the current ratio, but excludes inventory, which can be hard to sell quickly

Leverage and coverage ratios:
- Debt-to-equity: Total debt compared with shareholders' equity
- Interest coverage: EBIT divided by interest expense. With EBIT of $120 million and interest of $30 million, coverage is 4.0 times
- Net debt to EBITDA: How many years of earnings it would take to repay net debt

A low interest coverage ratio means a small drop in earnings could make debt payments difficult.

KEY CONCEPT: Strong businesses survive downturns because their balance sheets were built for them.`,
        order: 4,
        xpReward: 50,
        estimatedMinutes: 9,
    },
    {
        moduleSlug: 'fixed-income-analysis',
        slug: 'yield-measures',
        title: 'Yield Measures',
        content: `A bond's coupon rate is fixed, but its price changes, so investors use yield measures to compare bonds.

Current yield = annual coupon / price. A $1,000 par bond with a 5% coupon trades at $950. Its annual coupon is $50, so the current yield is 50 / 950, or about 5.26%.

Yield to maturity, or YTM, is the total annual return if you hold the bond to maturity, collect every coupon, and reinvest them at the same yield. It includes the gain from buying below par.

- Bond at a discount (price below par): YTM is above the coupon rate
- Bond at par: YTM equals the coupon rate
- Bond at a premium (price above par): YTM is below the coupon rate

KEY CONCEPT: Price and yield move in opposite directions. When one rises, the other falls.`,
        order: 1,
        xpReward: 50,
        estimatedMinutes: 9,
    },
    {
        moduleSlug: 'fixed-income-analysis',
        slug: 'duration-and-convexity',
        title: 'Duration and Convexity',
        content: `Duration measures how sensitive a bond's price is to changes in interest rates.

Price change (approx.) = - modified duration x change in yield

A bond with a modified duration of 7 should fall about 7% if yields rise 1 percentage point, and rise about 7% if yields fall 1 point.

Duration is higher for bonds with longer maturities and lower coupons. A 30-year zero-coupon bond has a much higher duration than a 2-year bond.

Duration is a straight-line estimate, but the real price-yield relationship is curved. Convexity measures that curve. With positive convexity, the actual price ends up better than the duration estimate: it falls less when yields rise and rises more when yields fall.

KEY CONCEPT: Duration tells you the size of the bet on interest rates. Convexity is the bonus on top.`,
        order: 2,
        xpReward: 50,
        estimatedMinutes: 9,
    },
    {
        moduleSlug: 'fixed-income-analysis',
        slug: 'credit-risk-and-spreads',
        title: 'Credit Risk and Spreads',
        content: `Bonds from companies carry credit risk: the chance the issuer cannot pay as promised.

The credit spread is the extra yield over a Treasury with a similar maturity. If a corporate bond yields 6.0% and a comparable Treasury yields 4.2%, the spread is 1.8 percentage points, or 180 basis points.

Rating agencies grade credit quality. On the S&P scale, BBB- and above is investment grade. Anything lower is high yield, often called junk.

Spreads move with the economy. In a recession, default risk rises and spreads widen. In a flight to quality, investors buy Treasuries for safety, pushing Treasury prices up and yields down.

When evaluating credit, analysts also consider the recovery rate, which is how much investors get back if a default happens.

KEY CONCEPT: A higher yield on a bond is payment for taking credit risk, not free money.`,
        order: 3,
        xpReward: 50,
        estimatedMinutes: 9,
    },
    {
        moduleSlug: 'fixed-income-analysis',
        slug: 'the-yield-curve',
        title: 'The Yield Curve',
        content: `The yield curve plots bond yields against maturity. Its shape tells a story about expectations for growth, inflation, and interest rates.

- Normal: Longer maturities yield more than shorter ones
- Flat: Short and long yields are similar
- Inverted: Short-term yields are higher than long-term yields

Several ideas explain the curve. The expectations view says long yields reflect expected future short rates. The liquidity preference view says investors want extra yield for tying money up longer, called a term premium.

An inverted curve has often come before recessions, because markets expect the central bank to cut rates later. The timing between inversion and a downturn has varied a lot.

Investors also talk about steepening, when the gap between long and short yields widens, and flattening, when it narrows.

KEY CONCEPT: The yield curve is the market's collective forecast. It is informative but not infallible.`,
        order: 4,
        xpReward: 50,
        estimatedMinutes: 9,
    },
    {
        moduleSlug: 'options-and-derivatives',
        slug: 'options-basics',
        title: 'Options Basics',
        content: `An option is a contract that gives the buyer the right, but not the obligation, to trade an asset at a set price before a set date.

- Call option: The right to buy at the strike price
- Put option: The right to sell at the strike price
- Premium: The price paid for the option

In the US, one equity option usually covers 100 shares. The buyer's maximum loss is the premium paid. The seller, or writer, receives the premium but takes on the obligation.

Example: you buy a call with a $50 strike for a $3 premium. If the stock is $58 at expiry, the call is worth $8, so your profit is $8 - $3 = $5 per share. Your breakeven is $50 + $3 = $53. If the stock stays below $50, the option expires worthless and you lose the $3.

KEY CONCEPT: Options give leveraged exposure with a known maximum loss for the buyer, but they can expire worthless.`,
        order: 1,
        xpReward: 50,
        estimatedMinutes: 9,
    },
    {
        moduleSlug: 'options-and-derivatives',
        slug: 'option-pricing-factors',
        title: 'What Drives Option Prices',
        content: `An option's price has two parts: intrinsic value and time value.

- Intrinsic value: What the option would be worth if exercised now. A $50 call with the stock at $55 has $5 of intrinsic value
- Time value: The extra amount paid for the chance the option becomes more valuable before expiry

Options are called in the money, at the money, or out of the money depending on how the stock price compares with the strike.

Main factors affecting price:
- Stock price and strike price
- Time to expiration: More time means more value
- Volatility: Higher volatility raises the price of both calls and puts
- Interest rates and dividends: Smaller effects

The Black-Scholes-Merton model, published in 1973, gave the first widely used formula for pricing options.

KEY CONCEPT: When you buy an option, you are buying volatility and time, and both can work against you.`,
        order: 2,
        xpReward: 50,
        estimatedMinutes: 9,
    },
    {
        moduleSlug: 'options-and-derivatives',
        slug: 'the-greeks',
        title: 'The Greeks',
        content: `The Greeks measure how an option's price responds to different forces.

- Delta: Change in the option price for a $1 change in the stock. Calls range from 0 to 1, puts from -1 to 0. A delta of 0.5 means a $2 rise in the stock should lift the option about $1
- Gamma: How fast delta itself changes as the stock moves
- Theta: Time decay, the value an option loses each day, all else equal
- Vega: Sensitivity to changes in volatility

For option buyers, theta works against them, because time passing erodes value. For option sellers, theta works in their favor.

Professionals use the Greeks to manage risk. A trader can hedge delta by holding stock against an option position, making the position less sensitive to small price moves.

KEY CONCEPT: The Greeks turn a complicated option into a few numbers you can manage.`,
        order: 3,
        xpReward: 50,
        estimatedMinutes: 9,
    },
    {
        moduleSlug: 'options-and-derivatives',
        slug: 'hedging-and-income-strategies',
        title: 'Hedging and Income Strategies',
        content: `Investors use options for protection and for income, not just speculation.

- Protective put: Own the stock and buy a put. It works like insurance against a large fall, and the premium is the cost
- Covered call: Own the stock and sell a call. You earn premium income, but give up gains above the strike
- Collar: Own the stock, buy a put, and sell a call to help pay for it. Both losses and gains are limited

Risks matter. Selling a call without owning the shares, called a naked call, has theoretically unlimited loss because the stock price can rise without limit. Short options can also be assigned, meaning you must deliver or buy shares.

Futures and forwards are related derivatives. They create an obligation, not just a right, to trade at a set price in the future.

This is general education, not advice. Options involve significant risk and are not suitable for everyone.

KEY CONCEPT: Every options strategy trades one risk or return for another. Nothing is free.`,
        order: 4,
        xpReward: 50,
        estimatedMinutes: 9,
    },
    {
        moduleSlug: 'factor-investing',
        slug: 'what-are-factors',
        title: 'What Are Factors?',
        content: `Factors are broad, persistent characteristics that explain differences in investment returns.

The best-known framework came from Eugene Fama and Kenneth French. Their three-factor model in 1993 explained returns using:
- Market: Exposure to the overall stock market
- Size: Smaller companies have historically earned more than larger ones
- Value: Cheaper stocks, relative to fundamentals, have historically earned more than expensive ones

In 2015 they extended it to five factors by adding profitability and investment.

Other widely studied factors include momentum, quality, and low volatility.

The idea is that returns come from exposure to a few underlying drivers, not just from picking individual stocks. Knowing your factor exposures tells you what really drives your portfolio.

KEY CONCEPT: Much of what looks like stock-picking skill is really exposure to well-known factors.`,
        order: 1,
        xpReward: 50,
        estimatedMinutes: 9,
    },
    {
        moduleSlug: 'factor-investing',
        slug: 'capm-and-beta',
        title: 'CAPM, Beta, and Alpha',
        content: `The Capital Asset Pricing Model, or CAPM, links expected return to risk.

Expected return = risk-free rate + beta x (market return - risk-free rate)

Beta measures sensitivity to the market. A beta of 1.2 means the stock tends to move 20% more than the market.

Example: risk-free rate 3%, beta 1.2, expected market return 8%. Expected return = 3% + 1.2 x (8% - 3%) = 3% + 6% = 9%.

Alpha is the return above what the model predicts for the risk taken. Positive alpha means outperformance beyond market risk. Finding it consistently is difficult.

CAPM has well-known limits. It uses one factor, relies on estimates, and real-world returns do not always fit it, which is why multi-factor models were developed.

KEY CONCEPT: Return above the market is not alpha unless it exceeds what the risk would predict.`,
        order: 2,
        xpReward: 50,
        estimatedMinutes: 9,
    },
    {
        moduleSlug: 'factor-investing',
        slug: 'value-momentum-and-quality',
        title: 'Value, Momentum, and Quality',
        content: `Three of the most studied factors work in different ways.

- Value: Buy stocks that look cheap relative to earnings, book value, or cash flow. Explanations include compensation for risk and investors overpaying for exciting growth stories
- Momentum: Buy recent winners and avoid recent losers. It reflects underreaction and herd behavior, but it can crash sharply when trends reverse
- Quality: Favor profitable companies with stable earnings and low debt

No factor works all the time. Value stocks, for example, trailed growth stocks for long stretches in the 2010s.

Researchers debate why factors exist. Some argue they are rewards for taking risk. Others point to behavioral biases that investors repeat. The explanation matters, because a premium with no lasting reason may disappear.

KEY CONCEPT: A factor premium is a historical pattern, not a promise.`,
        order: 3,
        xpReward: 50,
        estimatedMinutes: 9,
    },
    {
        moduleSlug: 'factor-investing',
        slug: 'factor-risks-and-implementation',
        title: 'Factor Risks and Implementation',
        content: `Factor strategies can be implemented through funds, often called smart beta or factor ETFs. Several risks deserve attention.

- Long dry spells: A factor can underperform for years, and many investors abandon it at the wrong time
- Tracking error: A factor portfolio can differ greatly from a standard market index, which can feel uncomfortable
- Crowding: When too much money chases a factor, the premium can shrink
- Data mining: Researchers test thousands of ideas, so some patterns appear by chance. A backtest with no sensible economic reason deserves suspicion
- Costs: Trading, fees, and taxes reduce what you keep

Combining several factors can help, because different factors tend to lead at different times.

KEY CONCEPT: Treat factor investing as a long-term discipline that needs patience, low costs, and realistic expectations.`,
        order: 4,
        xpReward: 50,
        estimatedMinutes: 9,
    },
    {
        moduleSlug: 'global-markets',
        slug: 'why-invest-globally',
        title: 'Why Invest Globally?',
        content: `The US is the largest stock market, but it is only part of the world's investment opportunities. Many other countries and companies also generate returns.

Home bias is the tendency to hold far more domestic investments than global market weights would suggest. It feels comfortable, but it concentrates risk in one economy and one currency.

Benefits of global diversification:
- Different economies grow and slow at different times
- Exposure to sectors and companies that may be rare at home
- Lower overall risk when correlations are below 1

The limit is that correlations between markets have risen over time, and they tend to rise further in crises, so diversification helps less exactly when you most want it.

KEY CONCEPT: Diversifying across countries spreads risk, but it does not remove the risk of global downturns.`,
        order: 1,
        xpReward: 50,
        estimatedMinutes: 9,
    },
    {
        moduleSlug: 'global-markets',
        slug: 'currency-risk-and-hedging',
        title: 'Currency Risk and Hedging',
        content: `When you own a foreign investment, you hold two assets at once: the investment and the currency it is priced in.

Return in your home currency is roughly (1 + local return) x (1 + currency change) - 1.

Example: a foreign stock gains 10% in local terms, but the foreign currency falls 6% against the dollar. In dollars, the return is 1.10 x 0.94 - 1 = 3.4%. A good stock result was mostly erased by the currency.

Investors can hedge currency risk using forward contracts. Hedging reduces swings from exchange rates, but it has a cost that mostly reflects the interest rate gap between the two currencies. It also does not protect against the stock itself falling.

Some investors leave currency unhedged on purpose, because it can diversify a portfolio.

KEY CONCEPT: Currency is a source of return and risk that is easy to overlook.`,
        order: 2,
        xpReward: 50,
        estimatedMinutes: 9,
    },
    {
        moduleSlug: 'global-markets',
        slug: 'developed-vs-emerging-markets',
        title: 'Developed vs Emerging Markets',
        content: `Developed markets, such as the US, Japan, and Western Europe, have mature economies and strong institutions. Emerging markets, such as India, Brazil, and others, are growing faster but are less established.

Potential advantages of emerging markets:
- Faster economic growth and younger populations
- Rising consumer demand
- Different drivers than developed economies

Typical risks:
- Political instability and policy changes
- Weaker governance and investor protections
- Lower liquidity, making large trades harder
- Greater currency swings

Faster economic growth does not automatically mean higher stock returns, because prices may already reflect it.

American Depositary Receipts, or ADRs, let US investors buy shares of many foreign companies on US exchanges in dollars, though they still carry currency and foreign-market risk.

KEY CONCEPT: Growth is not the same as returns. Valuation and risk still matter.`,
        order: 3,
        xpReward: 50,
        estimatedMinutes: 9,
    },
    {
        moduleSlug: 'global-markets',
        slug: 'global-macro-forces',
        title: 'Global Macro Forces',
        content: `Several large forces shape international markets.

- Interest rate differentials: Money tends to flow toward higher yields, which affects currencies
- Exchange rate regimes: Some currencies float freely. Others are pegged, meaning a government fixes the rate to another currency or a basket. Pegs can break under pressure
- Trade and capital flows: Large trade deficits or surpluses influence currencies and policy
- Commodity exposure: Some economies depend on oil or metals, so their markets follow commodity prices
- Sovereign risk: The risk that a government defaults or changes the rules in ways that hurt investors

A strong dollar usually lowers the dollar value of foreign investments and hurts US exporters. A weak dollar does the opposite.

KEY CONCEPT: Global investing means watching policy and politics as well as companies.`,
        order: 4,
        xpReward: 50,
        estimatedMinutes: 9,
    },
    {
        moduleSlug: 'alternative-investments',
        slug: 'real-estate-and-reits',
        title: 'Real Estate and REITs',
        content: `Real estate can add income and diversification. Investors can own it directly or through real estate investment trusts, or REITs.

A REIT is a company that owns or finances income-producing property. In the US, REITs must distribute at least 90% of their taxable income to shareholders as dividends, which is why they often pay high yields.

- Direct property: Control and tax benefits, but large sums, high costs, and low liquidity
- Public REITs: Trade like stocks, offer instant liquidity and diversification
- Property types: Apartments, offices, warehouses, healthcare, data centers, and more

REITs are sensitive to interest rates. Higher rates raise borrowing costs and make their yields less attractive compared with bonds.

KEY CONCEPT: REITs offer real estate exposure with stock-like liquidity, but they behave more like stocks than like physical property in the short run.`,
        order: 1,
        xpReward: 50,
        estimatedMinutes: 9,
    },
    {
        moduleSlug: 'alternative-investments',
        slug: 'private-equity-and-venture-capital',
        title: 'Private Equity and Venture Capital',
        content: `Private equity invests in companies that are not listed on public exchanges.

- Buyout funds: Buy established companies, often using borrowed money (a leveraged buyout), improve them, and sell later
- Venture capital: Invests in young companies with high growth potential and high failure rates

Investors commit capital and the fund calls it over time through capital calls. Money is usually locked up for about ten years.

Early returns often look negative because of management fees and investments that have not yet matured. Later returns can rise as companies are sold. This pattern is called the J-curve.

Differences between top and bottom managers are very large, so manager selection matters more than in public markets. Fees are also high.

KEY CONCEPT: Private equity can offer higher returns, but it requires patience, large commitments, and the ability to be locked in.`,
        order: 2,
        xpReward: 50,
        estimatedMinutes: 9,
    },
    {
        moduleSlug: 'alternative-investments',
        slug: 'hedge-fund-strategies',
        title: 'Hedge Fund Strategies',
        content: `Hedge funds are private funds that use a wide range of strategies, often with leverage and short selling.

Common strategies include:
- Long/short equity: Buy stocks expected to rise and short stocks expected to fall
- Market neutral: Balance longs and shorts to reduce market exposure
- Global macro: Bet on interest rates, currencies, and economic trends
- Event-driven: Trade around mergers, bankruptcies, and restructurings

Some funds describe their goal as absolute return, meaning gains in any market. That label should be treated with caution, because hedge funds can and do lose money.

Be careful with reported averages. Survivorship bias occurs when funds that fail drop out of databases, so the remaining data looks better than reality. Fees, often 2% of assets plus 20% of profits, also reduce what investors keep.

KEY CONCEPT: Hedge fund is a structure, not a promise of lower risk.`,
        order: 3,
        xpReward: 50,
        estimatedMinutes: 9,
    },
    {
        moduleSlug: 'alternative-investments',
        slug: 'commodities-and-due-diligence',
        title: 'Commodities and Due Diligence',
        content: `Commodities are physical goods such as oil, gold, and wheat. They produce no cash flow by themselves, so their return depends on price changes. Most investors gain exposure through futures.

The futures curve matters. In contango, futures prices are higher than the current price. A fund that rolls expiring contracts into more expensive ones suffers a negative roll yield, which drags on returns. In backwardation, the opposite can occur.

Due diligence is the work of checking an alternative investment before committing money. Key questions include:
- Is the strategy clearly explained, and do you understand it?
- Are the results independently audited?
- What are all the fees, and what are the withdrawal terms?

A major red flag is very smooth, consistently high returns that are hard to explain. This was a feature of the fraud run by Bernard Madoff, exposed in 2008.

KEY CONCEPT: If you cannot understand how an investment makes money, do not invest in it.`,
        order: 4,
        xpReward: 50,
        estimatedMinutes: 9,
    },
    {
        moduleSlug: 'advanced-portfolio-management',
        slug: 'risk-budgeting-and-var',
        title: 'Risk Budgeting and Value at Risk',
        content: `Risk budgeting treats risk like money: you decide how much to spend in total and divide it among strategies or positions.

Value at Risk, or VaR, summarizes potential loss in a single number. A 95% one-day VaR of $1 million means there is a 5% chance of losing more than $1 million in a day.

VaR has important limits:
- It says nothing about how bad losses can be once the threshold is exceeded
- It depends on assumptions about how returns behave, which often fail in crises

Expected shortfall, also called conditional VaR, measures the average loss on the days when losses exceed the VaR level. It describes the tail better.

Stress tests and scenario analysis complement these measures, as you saw earlier.

KEY CONCEPT: A single risk number can create false comfort. Always ask what happens in the tail.`,
        order: 1,
        xpReward: 50,
        estimatedMinutes: 9,
    },
    {
        moduleSlug: 'advanced-portfolio-management',
        slug: 'performance-measurement',
        title: 'Performance Measurement',
        content: `Measuring performance properly means accounting for risk.

- Sharpe ratio: Excess return divided by standard deviation
- Sortino ratio: Similar, but uses downside deviation, which counts only bad volatility
- Information ratio: Active return divided by tracking error. An active return of 2% with a tracking error of 4% gives an information ratio of 0.5
- Treynor ratio: Excess return divided by beta

The right measure depends on the question. The information ratio suits judging an active manager against a benchmark. The Sortino ratio suits investors who care mainly about losses.

Performance should be judged over full market cycles and after fees. A manager who beats the benchmark for three years may simply have been lucky.

KEY CONCEPT: Skill shows up as consistent risk-adjusted outperformance, not a single good year.`,
        order: 2,
        xpReward: 50,
        estimatedMinutes: 9,
    },
    {
        moduleSlug: 'advanced-portfolio-management',
        slug: 'liability-driven-and-goals-based-investing',
        title: 'Liability-Driven and Goals-Based Investing',
        content: `Different investors need different approaches.

Liability-driven investing, or LDI, builds a portfolio to match future obligations. Pension funds use it, because they must pay retirees specific amounts in specific years. They hold assets, such as long bonds, whose value moves with their liabilities.

Goals-based investing organizes an individual's money into buckets by goal:
- Safety: Money for essential needs, held in low-risk assets
- Market: Money for long-term goals, invested for growth
- Aspirational: Money for big wishes, where higher risk is acceptable

This approach is useful because it ties risk to purpose. It helps investors stay calm in a downturn, since their essential needs are already covered.

KEY CONCEPT: Start with what the money is for. The portfolio should follow the goal, not the other way around.`,
        order: 3,
        xpReward: 50,
        estimatedMinutes: 9,
    },
    {
        moduleSlug: 'advanced-portfolio-management',
        slug: 'fiduciary-duty-and-ethics',
        title: 'Fiduciary Duty and Ethics',
        content: `Professional investing depends on trust. Rules and ethics protect clients.

A fiduciary must act in the client's best interest, put the client's interests first, and manage conflicts of interest. Registered investment advisers are fiduciaries under the Investment Advisers Act of 1940. Broker-dealers follow a different rule, Regulation Best Interest, which took effect in 2020 and requires them to act in the retail customer's best interest when recommending investments.

Conflicts of interest are common, for example when a product pays the adviser a higher commission. The right response is to disclose them and manage them.

Insider trading, which means trading on material information that is not public, is illegal.

Congratulations on completing the Master level. You now understand financial statements, bonds, derivatives, factors, global markets, alternatives, and professional portfolio management.

KEY CONCEPT: Expertise earns trust only when it is paired with integrity.`,
        order: 4,
        xpReward: 50,
        estimatedMinutes: 9,
    },
];

// ============================================
// STEP 4 — MODULE QUIZZES DATA
// One quiz per module — 5 questions each
// correctAnswer is NEVER sent to frontend
// ============================================

const moduleQuizzesData = [
    {
        moduleSlug: 'money-management',
        title: 'Money Management Quiz',
        questionCount: 5,
        passThreshold: 80,
        xpReward: 50,
        questions: [
            {
                id: 'mm-q1',
                question: 'What does the 50/30/20 budgeting rule recommend for savings?',
                options: [
                    { label: 'A', value: '10% of income' },
                    { label: 'B', value: '20% of income' },
                    { label: 'C', value: '30% of income' },
                    { label: 'D', value: '50% of income' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'mm-q2',
                question: 'What is the recommended size for an emergency fund?',
                options: [
                    { label: 'A', value: '1 month of expenses' },
                    { label: 'B', value: '3 to 6 months of expenses' },
                    { label: 'C', value: '12 months of expenses' },
                    { label: 'D', value: '$10,000 flat' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'mm-q3',
                question: 'What does "pay yourself first" mean?',
                options: [
                    { label: 'A', value: 'Buy what you want before paying bills' },
                    { label: 'B', value: 'Transfer to savings before spending on anything else' },
                    { label: 'C', value: 'Pay off all debts before saving' },
                    { label: 'D', value: 'Give yourself a raise' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'mm-q4',
                question: 'Where should you keep your emergency fund?',
                options: [
                    { label: 'A', value: 'In stocks for higher returns' },
                    { label: 'B', value: 'In a checking account' },
                    { label: 'C', value: 'In a high-yield savings account' },
                    { label: 'D', value: 'In cash at home' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'mm-q5',
                question: 'What is the first step to building a budget?',
                options: [
                    { label: 'A', value: 'Cut all spending immediately' },
                    { label: 'B', value: 'Open a new bank account' },
                    { label: 'C', value: 'Track what you currently spend for one month' },
                    { label: 'D', value: 'Ask a financial advisor' },
                ],
                correctAnswer: 'C',
            },
        ],
    },
    {
        moduleSlug: 'what-is-investing',
        title: 'What Is Investing Quiz',
        questionCount: 5,
        passThreshold: 80,
        xpReward: 50,
        questions: [
            {
                id: 'wi-q1',
                question: 'What is the main reason to invest rather than keep all money in cash?',
                options: [
                    { label: 'A', value: 'Investing is required by law' },
                    { label: 'B', value: 'To beat inflation and grow purchasing power' },
                    { label: 'C', value: 'Cash is not safe in banks' },
                    { label: 'D', value: 'To avoid paying taxes' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'wi-q2',
                question: 'What is compound interest?',
                options: [
                    { label: 'A', value: 'Interest paid to your bank' },
                    { label: 'B', value: 'Earning interest on your original amount only' },
                    { label: 'C', value: 'Earning interest on both your principal and accumulated interest' },
                    { label: 'D', value: 'A type of bank fee' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'wi-q3',
                question: 'What does a long time horizon allow an investor to do?',
                options: [
                    { label: 'A', value: 'Avoid all risk' },
                    { label: 'B', value: 'Take on more risk because there is time to recover from downturns' },
                    { label: 'C', value: 'Guarantee higher returns' },
                    { label: 'D', value: 'Avoid paying taxes on gains' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'wi-q4',
                question: 'How is investing different from gambling?',
                options: [
                    { label: 'A', value: 'Investing always makes money' },
                    { label: 'B', value: 'Gambling is legal and investing is not' },
                    { label: 'C', value: 'Investing takes on existing economic risk for potential reward, gambling creates risk artificially' },
                    { label: 'D', value: 'There is no difference' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'wi-q5',
                question: 'What is the historical average annual return of the stock market?',
                options: [
                    { label: 'A', value: '2-3%' },
                    { label: 'B', value: '7-10%' },
                    { label: 'C', value: '15-20%' },
                    { label: 'D', value: '25-30%' },
                ],
                correctAnswer: 'B',
            },
        ],
    },
    {
        moduleSlug: 'stocks-basics',
        title: 'Stocks Quiz',
        questionCount: 5,
        passThreshold: 80,
        xpReward: 50,
        questions: [
            {
                id: 'sb-q1',
                question: 'What does a stock represent?',
                options: [
                    { label: 'A', value: 'A loan to a company' },
                    { label: 'B', value: 'Ownership share in a company' },
                    { label: 'C', value: 'A government bond' },
                    { label: 'D', value: 'A savings account' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'sb-q2',
                question: 'What is a dividend?',
                options: [
                    { label: 'A', value: 'A fee charged by brokers' },
                    { label: 'B', value: 'A portion of company profits paid to shareholders' },
                    { label: 'C', value: 'The total value of a company' },
                    { label: 'D', value: 'The price of a single share' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'sb-q3',
                question: 'What does market capitalization (market cap) represent?',
                options: [
                    { label: 'A', value: 'The daily trading volume' },
                    { label: 'B', value: 'The price of one share' },
                    { label: 'C', value: 'Total value of all shares outstanding' },
                    { label: 'D', value: 'Annual company revenue' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'sb-q4',
                question: 'When do US stock markets trade?',
                options: [
                    { label: 'A', value: '24 hours a day, 7 days a week' },
                    { label: 'B', value: 'Monday-Friday, 9:30 AM to 4:00 PM Eastern Time' },
                    { label: 'C', value: 'Monday-Saturday, 8:00 AM to 6:00 PM' },
                    { label: 'D', value: 'Only on business days in December' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'sb-q5',
                question: 'What causes stock prices to rise?',
                options: [
                    { label: 'A', value: 'Government decisions only' },
                    { label: 'B', value: 'When more people want to sell than buy' },
                    { label: 'C', value: 'When more people want to buy than sell' },
                    { label: 'D', value: 'When inflation rises' },
                ],
                correctAnswer: 'C',
            },
        ],
    },
    {
        moduleSlug: 'bonds-basics',
        title: 'Bonds Quiz',
        questionCount: 5,
        passThreshold: 80,
        xpReward: 50,
        questions: [
            {
                id: 'bb-q1',
                question: 'What is a bond?',
                options: [
                    { label: 'A', value: 'A share of ownership in a company' },
                    { label: 'B', value: 'A loan you give to a company or government' },
                    { label: 'C', value: 'A type of savings account' },
                    { label: 'D', value: 'A cryptocurrency' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'bb-q2',
                question: 'What is a coupon rate on a bond?',
                options: [
                    { label: 'A', value: 'A discount you get when buying the bond' },
                    { label: 'B', value: 'The annual interest rate paid to bondholders' },
                    { label: 'C', value: 'The bond\'s market price' },
                    { label: 'D', value: 'A penalty for selling early' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'bb-q3',
                question: 'Why are bonds considered safer than stocks?',
                options: [
                    { label: 'A', value: 'Bonds always increase in value' },
                    { label: 'B', value: 'Bonds offer predictable payments and return of principal' },
                    { label: 'C', value: 'Bonds are backed by gold' },
                    { label: 'D', value: 'Bonds have higher returns' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'bb-q4',
                question: 'Why do investors hold both stocks and bonds?',
                options: [
                    { label: 'A', value: 'It is required by law' },
                    { label: 'B', value: 'They tend to balance each other — when stocks fall, bonds often hold steady' },
                    { label: 'C', value: 'Bonds double stock returns' },
                    { label: 'D', value: 'To avoid all risk' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'bb-q5',
                question: 'Which is considered the safest investment in the world?',
                options: [
                    { label: 'A', value: 'Corporate bonds' },
                    { label: 'B', value: 'Gold' },
                    { label: 'C', value: 'US Treasury bonds' },
                    { label: 'D', value: 'Real estate' },
                ],
                correctAnswer: 'C',
            },
        ],
    },
    {
        moduleSlug: 'risk-and-return',
        title: 'Risk & Return Quiz',
        questionCount: 5,
        passThreshold: 80,
        xpReward: 50,
        questions: [
            {
                id: 'rr-q1',
                question: 'What does investment risk mean?',
                options: [
                    { label: 'A', value: 'The chance your investment makes money' },
                    { label: 'B', value: 'The possibility that your investment loses value' },
                    { label: 'C', value: 'The fees charged by brokers' },
                    { label: 'D', value: 'The tax rate on investment gains' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'rr-q2',
                question: 'What is inflation risk?',
                options: [
                    { label: 'A', value: 'The risk that inflation causes your job loss' },
                    { label: 'B', value: 'The risk that your returns do not keep pace with rising prices' },
                    { label: 'C', value: 'The risk of buying too many bonds' },
                    { label: 'D', value: 'The risk that stocks rise too fast' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'rr-q3',
                question: 'What typically happens to potential return as investment risk increases?',
                options: [
                    { label: 'A', value: 'Returns decrease' },
                    { label: 'B', value: 'Returns stay the same' },
                    { label: 'C', value: 'Returns increase' },
                    { label: 'D', value: 'There is no relationship' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'rr-q4',
                question: 'What are the two components of risk tolerance?',
                options: [
                    { label: 'A', value: 'Age and income' },
                    { label: 'B', value: 'Ability to take risk and willingness to take risk' },
                    { label: 'C', value: 'Time horizon and net worth' },
                    { label: 'D', value: 'Education and experience' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'rr-q5',
                question: 'What is the best portfolio for an investor?',
                options: [
                    { label: 'A', value: 'The one with the highest returns' },
                    { label: 'B', value: 'The one with the lowest risk' },
                    { label: 'C', value: 'The one you can stick with through good times and bad times' },
                    { label: 'D', value: 'The one recommended by your bank' },
                ],
                correctAnswer: 'C',
            },
        ],
    },

    // ══════════════ INTERMEDIATE / ADVANCED / EXPERT MODULE QUIZZES ══════════════
    {
        moduleSlug: 'asset-allocation',
        title: 'Asset Allocation Quiz',
        questionCount: 5,
        passThreshold: 80,
        xpReward: 50,
        questions: [
            {
                id: 'aa-q1',
                question: 'What is asset allocation?',
                options: [
                    { label: 'A', value: 'Choosing the one stock you expect to rise the most' },
                    { label: 'B', value: 'Moving everything to cash before every market fall' },
                    { label: 'C', value: 'Dividing your money among stocks, bonds, and cash' },
                    { label: 'D', value: 'Selecting the brokerage account with the lowest fees' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'aa-q2',
                question: 'What role do bonds typically play in a portfolio?',
                options: [
                    { label: 'A', value: 'Delivering the highest possible growth' },
                    { label: 'B', value: 'Eliminating all risk' },
                    { label: 'C', value: 'Providing income and stability' },
                    { label: 'D', value: 'Replacing the need for a plan' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'aa-q3',
                question: 'A portfolio with 60% stocks and 40% bonds is commonly called what?',
                options: [
                    { label: 'A', value: 'A 40/60 portfolio' },
                    { label: 'B', value: 'A 60/40 portfolio' },
                    { label: 'C', value: 'A cash-only portfolio' },
                    { label: 'D', value: 'A fully aggressive portfolio' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'aa-q4',
                question: 'Which goal usually calls for a more conservative allocation?',
                options: [
                    { label: 'A', value: 'Retiring in 35 years' },
                    { label: 'B', value: 'A goal more than 25 years away' },
                    { label: 'C', value: 'Money you will not need for decades' },
                    { label: 'D', value: 'Buying a home in 3 years' },
                ],
                correctAnswer: 'D',
            },
            {
                id: 'aa-q5',
                question: 'What should mainly drive your asset allocation?',
                options: [
                    { label: 'A', value: 'Your goals, timeline, and comfort with risk' },
                    { label: 'B', value: 'Whatever the financial headlines say this week' },
                    { label: 'C', value: 'The investment that performed best last month' },
                    { label: 'D', value: 'What most of your friends and family are buying' },
                ],
                correctAnswer: 'A',
            },
        ],
    },
    {
        moduleSlug: 'etfs-and-mutual-funds',
        title: 'ETFs vs Mutual Funds Quiz',
        questionCount: 5,
        passThreshold: 80,
        xpReward: 50,
        questions: [
            {
                id: 'em-q1',
                question: 'How does an ETF trade?',
                options: [
                    { label: 'A', value: 'Once per day, after the market has closed' },
                    { label: 'B', value: 'Only by mailing a form to the fund company' },
                    { label: 'C', value: 'On an exchange all day, like a stock' },
                    { label: 'D', value: 'Only during weekend trading sessions' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'em-q2',
                question: 'When is a mutual fund priced?',
                options: [
                    { label: 'A', value: 'Every second while the market is open' },
                    { label: 'B', value: 'Whenever the fund manager decides to' },
                    { label: 'C', value: 'Once a week, on Friday afternoon' },
                    { label: 'D', value: 'Once a day, after the market closes' },
                ],
                correctAnswer: 'D',
            },
            {
                id: 'em-q3',
                question: 'What is an expense ratio?',
                options: [
                    { label: 'A', value: 'The fund\'s total profit over the past year' },
                    { label: 'B', value: 'The yearly fee charged as a percent of assets' },
                    { label: 'C', value: 'The number of different holdings in the fund' },
                    { label: 'D', value: 'A one-time fee paid when you first buy shares' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'em-q4',
                question: 'On a $10,000 investment, how much does a 1% expense ratio cost per year?',
                options: [
                    { label: 'A', value: '$100' },
                    { label: 'B', value: '$10' },
                    { label: 'C', value: '$1,000' },
                    { label: 'D', value: '$1' },
                ],
                correctAnswer: 'A',
            },
            {
                id: 'em-q5',
                question: 'What do most index funds aim to do?',
                options: [
                    { label: 'A', value: 'Beat the market by a wide margin every year' },
                    { label: 'B', value: 'Avoid every loss during market declines' },
                    { label: 'C', value: 'Hold only a single company\'s stock' },
                    { label: 'D', value: 'Match the return of a market index' },
                ],
                correctAnswer: 'D',
            },
        ],
    },
    {
        moduleSlug: 'market-cycles',
        title: 'Market Cycles Quiz',
        questionCount: 5,
        passThreshold: 80,
        xpReward: 50,
        questions: [
            {
                id: 'mc-q1',
                question: 'A bear market is commonly defined as a fall of how much from a recent high?',
                options: [
                    { label: 'A', value: '5% or more' },
                    { label: 'B', value: '1% or more' },
                    { label: 'C', value: '20% or more' },
                    { label: 'D', value: '50% or more' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'mc-q2',
                question: 'Which is the correct order of the market cycle phases?',
                options: [
                    { label: 'A', value: 'Expansion, peak, contraction, trough' },
                    { label: 'B', value: 'Peak, expansion, trough, contraction' },
                    { label: 'C', value: 'Trough, peak, expansion, contraction' },
                    { label: 'D', value: 'Contraction, expansion, trough, peak' },
                ],
                correctAnswer: 'A',
            },
            {
                id: 'mc-q3',
                question: 'What is dollar-cost averaging?',
                options: [
                    { label: 'A', value: 'Investing a fixed amount on a regular schedule' },
                    { label: 'B', value: 'Putting all of your money in at the market low' },
                    { label: 'C', value: 'Selling a fixed amount whenever prices fall' },
                    { label: 'D', value: 'Buying only after prices have risen for a week' },
                ],
                correctAnswer: 'A',
            },
            {
                id: 'mc-q4',
                question: 'Why is timing the market so difficult?',
                options: [
                    { label: 'A', value: 'Markets never change direction once a trend begins' },
                    { label: 'B', value: 'Peaks and troughs are clear only in hindsight' },
                    { label: 'C', value: 'Stock exchanges close during major turning points' },
                    { label: 'D', value: 'Only professional traders are allowed to see price charts' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'mc-q5',
                question: 'What is a common mistake during a downturn?',
                options: [
                    { label: 'A', value: 'Continuing to invest the same amount each month' },
                    { label: 'B', value: 'Keeping a cash reserve for unexpected expenses and emergencies' },
                    { label: 'C', value: 'Holding a diversified mix of stocks and bonds' },
                    { label: 'D', value: 'Selling after prices fall and missing the recovery' },
                ],
                correctAnswer: 'D',
            },
        ],
    },
    {
        moduleSlug: 'diversification',
        title: 'Diversification Quiz',
        questionCount: 5,
        passThreshold: 80,
        xpReward: 50,
        questions: [
            {
                id: 'dv-q1',
                question: 'What is the main purpose of diversification?',
                options: [
                    { label: 'A', value: 'To guarantee that your portfolio makes a profit' },
                    { label: 'B', value: 'To remove the risk of the entire market falling' },
                    { label: 'C', value: 'To avoid paying fees on every investment you own' },
                    { label: 'D', value: 'To reduce the damage any single investment can do' },
                ],
                correctAnswer: 'D',
            },
            {
                id: 'dv-q2',
                question: 'If a stock is 10% of your portfolio and falls 50%, how much does your portfolio lose from it?',
                options: [
                    { label: 'A', value: '10%' },
                    { label: 'B', value: '50%' },
                    { label: 'C', value: '5%' },
                    { label: 'D', value: '25%' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'dv-q3',
                question: 'A correlation of -1 means two investments...',
                options: [
                    { label: 'A', value: 'Move together perfectly' },
                    { label: 'B', value: 'Move in opposite directions' },
                    { label: 'C', value: 'Are unrelated' },
                    { label: 'D', value: 'Always have the same price' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'dv-q4',
                question: 'Which kind of risk can diversification NOT remove?',
                options: [
                    { label: 'A', value: 'The risk of one company failing or going bankrupt' },
                    { label: 'B', value: 'The risk of a scandal at a single firm' },
                    { label: 'C', value: 'The risk of one industry struggling for a year' },
                    { label: 'D', value: 'Market risk, the risk that the whole market falls' },
                ],
                correctAnswer: 'D',
            },
            {
                id: 'dv-q5',
                question: 'What is diworsification?',
                options: [
                    { label: 'A', value: 'Owning too many overlapping funds for little benefit' },
                    { label: 'B', value: 'Putting your whole portfolio into a single company stock' },
                    { label: 'C', value: 'Selling every one of your holdings on the same day' },
                    { label: 'D', value: 'Investing only in government bonds for many decades' },
                ],
                correctAnswer: 'A',
            },
        ],
    },
    {
        moduleSlug: 'rebalancing',
        title: 'Rebalancing Quiz',
        questionCount: 5,
        passThreshold: 80,
        xpReward: 50,
        questions: [
            {
                id: 'rb-q1',
                question: 'What is rebalancing?',
                options: [
                    { label: 'A', value: 'Selling everything and starting over from scratch' },
                    { label: 'B', value: 'Returning your portfolio to its target allocation' },
                    { label: 'C', value: 'Buying only whichever investment performed best' },
                    { label: 'D', value: 'Moving all of your money into cash for safety' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'rb-q2',
                question: 'Your 60/40 portfolio drifts to 70/30 after stocks rally. What restores it?',
                options: [
                    { label: 'A', value: 'Buying more stocks with new money' },
                    { label: 'B', value: 'Selling all of your bonds at once' },
                    { label: 'C', value: 'Selling some stocks and buying bonds' },
                    { label: 'D', value: 'Waiting and doing nothing until next year' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'rb-q3',
                question: 'What is a threshold-based rebalancing rule?',
                options: [
                    { label: 'A', value: 'Rebalancing when a holding drifts a set amount' },
                    { label: 'B', value: 'Rebalancing on the same calendar date every year' },
                    { label: 'C', value: 'Rebalancing only after the market has crashed badly' },
                    { label: 'D', value: 'Never rebalancing, whatever the drift becomes' },
                ],
                correctAnswer: 'A',
            },
            {
                id: 'rb-q4',
                question: 'Which approach can reduce the need to sell when rebalancing?',
                options: [
                    { label: 'A', value: 'Trading more often to catch every price move' },
                    { label: 'B', value: 'Buying whichever asset has been rising fastest' },
                    { label: 'C', value: 'Ignoring your targets until the next crisis' },
                    { label: 'D', value: 'Sending new money to the asset class below target' },
                ],
                correctAnswer: 'D',
            },
            {
                id: 'rb-q5',
                question: 'What is a possible cost of rebalancing in a taxable account?',
                options: [
                    { label: 'A', value: 'A guaranteed loss on every trade you make' },
                    { label: 'B', value: 'Capital gains taxes on investments you sell' },
                    { label: 'C', value: 'Higher inflation across your whole portfolio' },
                    { label: 'D', value: 'A permanent drop in your portfolio\'s diversification' },
                ],
                correctAnswer: 'B',
            },
        ],
    },
    {
        moduleSlug: 'portfolio-construction',
        title: 'Portfolio Construction Quiz',
        questionCount: 5,
        passThreshold: 80,
        xpReward: 50,
        questions: [
            {
                id: 'pc-q1',
                question: 'In a core-and-satellite portfolio, what usually forms the core?',
                options: [
                    { label: 'A', value: 'A single high-risk stock you feel strongly about' },
                    { label: 'B', value: 'Only cash and very short-term bonds' },
                    { label: 'C', value: 'Frequent short-term trades in several sectors' },
                    { label: 'D', value: 'Low-cost, broadly diversified index funds' },
                ],
                correctAnswer: 'D',
            },
            {
                id: 'pc-q2',
                question: 'What does the Sharpe ratio measure?',
                options: [
                    { label: 'A', value: 'The total amount paid in yearly fees' },
                    { label: 'B', value: 'Return earned per unit of risk' },
                    { label: 'C', value: 'The number of holdings in a portfolio' },
                    { label: 'D', value: 'How much tax is owed on the gains' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'pc-q3',
                question: 'A portfolio returns 9%, the risk-free rate is 3%, and the standard deviation is 12%. What is the Sharpe ratio?',
                options: [
                    { label: 'A', value: '0.25' },
                    { label: 'B', value: '0.75' },
                    { label: 'C', value: '0.5' },
                    { label: 'D', value: '1.5' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'pc-q4',
                question: 'Who introduced Modern Portfolio Theory in 1952?',
                options: [
                    { label: 'A', value: 'Harry Markowitz' },
                    { label: 'B', value: 'Warren Buffett' },
                    { label: 'C', value: 'Benjamin Graham' },
                    { label: 'D', value: 'John Maynard Keynes' },
                ],
                correctAnswer: 'A',
            },
            {
                id: 'pc-q5',
                question: 'What does the efficient frontier show?',
                options: [
                    { label: 'A', value: 'The lowest-cost funds available at every level of size' },
                    { label: 'B', value: 'The highest expected return for each level of risk' },
                    { label: 'C', value: 'The exact future return of a given portfolio' },
                    { label: 'D', value: 'The best single stock to buy at this moment' },
                ],
                correctAnswer: 'B',
            },
        ],
    },
    {
        moduleSlug: 'valuation-basics',
        title: 'Valuation Basics Quiz',
        questionCount: 5,
        passThreshold: 80,
        xpReward: 50,
        questions: [
            {
                id: 'vb-q1',
                question: 'When a price is below an investment\'s estimated value, it may be...',
                options: [
                    { label: 'A', value: 'Overvalued' },
                    { label: 'B', value: 'Undervalued' },
                    { label: 'C', value: 'Illiquid' },
                    { label: 'D', value: 'Guaranteed to rise' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'vb-q2',
                question: 'A stock trades at $50 and earns $2.50 per share. What is its P/E ratio?',
                options: [
                    { label: 'A', value: '12.5' },
                    { label: 'B', value: '25' },
                    { label: 'C', value: '52.5' },
                    { label: 'D', value: '20' },
                ],
                correctAnswer: 'D',
            },
            {
                id: 'vb-q3',
                question: 'Why should valuation ratios be compared within the same industry?',
                options: [
                    { label: 'A', value: 'Every industry shares exactly the same normal ratio' },
                    { label: 'B', value: 'Ratios are only valid when applied to banks' },
                    { label: 'C', value: 'Normal ratios differ widely between industries' },
                    { label: 'D', value: 'Ratios never change once a company is listed' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'vb-q4',
                question: 'In a DCF model, why are future cash flows discounted?',
                options: [
                    { label: 'A', value: 'Money in the future is worth less than money today' },
                    { label: 'B', value: 'Companies pay investors a discount on future profits' },
                    { label: 'C', value: 'It makes the final estimate look larger' },
                    { label: 'D', value: 'Tax rules require every model to use a discount' },
                ],
                correctAnswer: 'A',
            },
            {
                id: 'vb-q5',
                question: 'What is a margin of safety?',
                options: [
                    { label: 'A', value: 'A fee your broker charges for providing valuations' },
                    { label: 'B', value: 'A guaranteed minimum return set by the regulator' },
                    { label: 'C', value: 'Buying well below your estimate of value' },
                    { label: 'D', value: 'Insurance purchased to cover losses in a portfolio' },
                ],
                correctAnswer: 'C',
            },
        ],
    },
    {
        moduleSlug: 'technical-analysis',
        title: 'Technical Analysis Quiz',
        questionCount: 5,
        passThreshold: 80,
        xpReward: 50,
        questions: [
            {
                id: 'ta-q1',
                question: 'What does technical analysis primarily study?',
                options: [
                    { label: 'A', value: 'A company\'s balance sheet only' },
                    { label: 'B', value: 'Government policy' },
                    { label: 'C', value: 'Price and trading volume patterns' },
                    { label: 'D', value: 'Employee satisfaction' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'ta-q2',
                question: 'An uptrend is generally described as...',
                options: [
                    { label: 'A', value: 'A series of lower highs and lower lows' },
                    { label: 'B', value: 'Prices moving sideways only' },
                    { label: 'C', value: 'A series of higher highs and higher lows' },
                    { label: 'D', value: 'A single day of gains' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'ta-q3',
                question: 'What is a price level where sellers have often stopped a rise called?',
                options: [
                    { label: 'A', value: 'Support' },
                    { label: 'B', value: 'Resistance' },
                    { label: 'C', value: 'Volume' },
                    { label: 'D', value: 'Yield' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'ta-q4',
                question: 'When the 50-day moving average crosses above the 200-day moving average, it is called a...',
                options: [
                    { label: 'A', value: 'Golden cross' },
                    { label: 'B', value: 'Death cross' },
                    { label: 'C', value: 'Breakdown' },
                    { label: 'D', value: 'Reversal tax' },
                ],
                correctAnswer: 'A',
            },
            {
                id: 'ta-q5',
                question: 'Why are moving averages called lagging indicators?',
                options: [
                    { label: 'A', value: 'They predict the future perfectly' },
                    { label: 'B', value: 'They only use tomorrow\'s data' },
                    { label: 'C', value: 'They ignore prices' },
                    { label: 'D', value: 'They are based on past prices' },
                ],
                correctAnswer: 'D',
            },
        ],
    },
    {
        moduleSlug: 'risk-management',
        title: 'Risk Management Quiz',
        questionCount: 5,
        passThreshold: 80,
        xpReward: 50,
        questions: [
            {
                id: 'rm-q1',
                question: 'What is position sizing?',
                options: [
                    { label: 'A', value: 'Choosing which exchange you will trade on' },
                    { label: 'B', value: 'Predicting where a stock\'s price will move next' },
                    { label: 'C', value: 'Deciding how much to put into one investment' },
                    { label: 'D', value: 'Counting the total number of shares you own' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'rm-q2',
                question: 'A stock that is 5% of your portfolio falls 40%. How much does your portfolio lose from it?',
                options: [
                    { label: 'A', value: '5%' },
                    { label: 'B', value: '20%' },
                    { label: 'C', value: '2%' },
                    { label: 'D', value: '40%' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'rm-q3',
                question: 'What is a limitation of a stop-loss order?',
                options: [
                    { label: 'A', value: 'It guarantees that you will lock in a profit every time' },
                    { label: 'B', value: 'Prices can gap past your level, so you sell lower' },
                    { label: 'C', value: 'It can only be placed on bonds, never stocks' },
                    { label: 'D', value: 'It prevents every loss during a market decline' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'rm-q4',
                question: 'What gain is needed to recover from a 50% loss?',
                options: [
                    { label: 'A', value: '50%' },
                    { label: 'B', value: '25%' },
                    { label: 'C', value: '75%' },
                    { label: 'D', value: '100%' },
                ],
                correctAnswer: 'D',
            },
            {
                id: 'rm-q5',
                question: 'What is a drawdown?',
                options: [
                    { label: 'A', value: 'The fall from a portfolio\'s peak to its lowest point' },
                    { label: 'B', value: 'A withdrawal of money from your bank account' },
                    { label: 'C', value: 'A refund received after filing your taxes' },
                    { label: 'D', value: 'A rise in the interest rate set by the central bank' },
                ],
                correctAnswer: 'A',
            },
        ],
    },
    {
        moduleSlug: 'macro-influence',
        title: 'Macro Influence Quiz',
        questionCount: 5,
        passThreshold: 80,
        xpReward: 50,
        questions: [
            {
                id: 'mi-q1',
                question: 'When interest rates rise, what typically happens to existing bond prices?',
                options: [
                    { label: 'A', value: 'They rise' },
                    { label: 'B', value: 'They stay the same' },
                    { label: 'C', value: 'They double' },
                    { label: 'D', value: 'They fall' },
                ],
                correctAnswer: 'D',
            },
            {
                id: 'mi-q2',
                question: 'What annual inflation rate does the US Federal Reserve aim for?',
                options: [
                    { label: 'A', value: 'About 2%' },
                    { label: 'B', value: 'About 0%' },
                    { label: 'C', value: 'About 8%' },
                    { label: 'D', value: 'About 15%' },
                ],
                correctAnswer: 'A',
            },
            {
                id: 'mi-q3',
                question: 'What do TIPS adjust with?',
                options: [
                    { label: 'A', value: 'Stock prices' },
                    { label: 'B', value: 'Currency exchange rates' },
                    { label: 'C', value: 'Oil prices' },
                    { label: 'D', value: 'Inflation' },
                ],
                correctAnswer: 'D',
            },
            {
                id: 'mi-q4',
                question: 'Which of these is a leading economic indicator?',
                options: [
                    { label: 'A', value: 'The unemployment rate' },
                    { label: 'B', value: 'New orders for manufactured goods' },
                    { label: 'C', value: 'Last quarter\'s reported profits' },
                    { label: 'D', value: 'Last year\'s GDP' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'mi-q5',
                question: 'What has an inverted yield curve often preceded?',
                options: [
                    { label: 'A', value: 'Booming growth' },
                    { label: 'B', value: 'Higher dividends' },
                    { label: 'C', value: 'Recessions' },
                    { label: 'D', value: 'Lower unemployment' },
                ],
                correctAnswer: 'C',
            },
        ],
    },
    {
        moduleSlug: 'behavioral-finance',
        title: 'Behavioral Finance Quiz',
        questionCount: 5,
        passThreshold: 80,
        xpReward: 50,
        questions: [
            {
                id: 'bf-q1',
                question: 'What is loss aversion?',
                options: [
                    { label: 'A', value: 'Treating gains and losses exactly the same' },
                    { label: 'B', value: 'Seeking riskier bets after a win' },
                    { label: 'C', value: 'Ignoring past performance entirely' },
                    { label: 'D', value: 'Feeling losses more strongly than equal gains' },
                ],
                correctAnswer: 'D',
            },
            {
                id: 'bf-q2',
                question: 'Seeking information that supports what you already believe is called...',
                options: [
                    { label: 'A', value: 'Anchoring' },
                    { label: 'B', value: 'Diversification' },
                    { label: 'C', value: 'Confirmation bias' },
                    { label: 'D', value: 'Rebalancing' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'bf-q3',
                question: 'Which pair introduced prospect theory in 1979?',
                options: [
                    { label: 'A', value: 'Harry Markowitz and William Sharpe' },
                    { label: 'B', value: 'Eugene Fama and Robert Shiller' },
                    { label: 'C', value: 'Daniel Kahneman and Amos Tversky' },
                    { label: 'D', value: 'John Bogle and Burton Malkiel' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'bf-q4',
                question: 'What often characterizes a market bubble?',
                options: [
                    { label: 'A', value: 'Steady prices that closely follow company earnings' },
                    { label: 'B', value: 'Prices rising far beyond value, driven by excitement' },
                    { label: 'C', value: 'A period of low trading activity and interest' },
                    { label: 'D', value: 'Falling prices that are backed by strong profits' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'bf-q5',
                question: 'What helps investors avoid emotional decisions?',
                options: [
                    { label: 'A', value: 'A written plan with rules set in advance' },
                    { label: 'B', value: 'Checking your portfolio prices every single hour' },
                    { label: 'C', value: 'Following whatever the crowd is currently doing' },
                    { label: 'D', value: 'Reacting quickly to every new market headline' },
                ],
                correctAnswer: 'A',
            },
        ],
    },
    {
        moduleSlug: 'institutional-thinking',
        title: 'Institutional Thinking Quiz',
        questionCount: 5,
        passThreshold: 80,
        xpReward: 50,
        questions: [
            {
                id: 'it-q1',
                question: 'What is a major advantage institutions like pension funds have?',
                options: [
                    { label: 'A', value: 'Guaranteed returns' },
                    { label: 'B', value: 'Immunity from market falls' },
                    { label: 'C', value: 'Free trading' },
                    { label: 'D', value: 'Very long time horizons' },
                ],
                correctAnswer: 'D',
            },
            {
                id: 'it-q2',
                question: 'What is a benchmark used for?',
                options: [
                    { label: 'A', value: 'Setting the tax rate that you will pay on gains' },
                    { label: 'B', value: 'Choosing which broker will hold your investments' },
                    { label: 'C', value: 'Comparing results against a reference point' },
                    { label: 'D', value: 'Predicting what inflation will be next year' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'it-q3',
                question: 'A portfolio has a beta of 1.2. What does that suggest?',
                options: [
                    { label: 'A', value: 'It tends to move about 20% less than the market' },
                    { label: 'B', value: 'It tends to move about 20% more than the market' },
                    { label: 'C', value: 'It is completely free of any market risk' },
                    { label: 'D', value: 'It always beats the market by exactly 20% a year' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'it-q4',
                question: 'What does the illiquidity premium refer to?',
                options: [
                    { label: 'A', value: 'Extra expected return for accepting less liquidity' },
                    { label: 'B', value: 'A penalty fee charged for selling an investment early' },
                    { label: 'C', value: 'The transaction cost of placing a stock trade' },
                    { label: 'D', value: 'A special tax applied to alternative investments' },
                ],
                correctAnswer: 'A',
            },
            {
                id: 'it-q5',
                question: 'What is the main lesson individuals can take from institutions?',
                options: [
                    { label: 'A', value: 'Copy their exact holdings in the same proportions' },
                    { label: 'B', value: 'Avoid diversification and focus on a few ideas' },
                    { label: 'C', value: 'Copy their process and discipline, not just holdings' },
                    { label: 'D', value: 'Trade as often as possible to capture every price move' },
                ],
                correctAnswer: 'C',
            },
        ],
    },
    {
        moduleSlug: 'stress-testing',
        title: 'Stress Testing Quiz',
        questionCount: 5,
        passThreshold: 80,
        xpReward: 50,
        questions: [
            {
                id: 'st-q1',
                question: 'What is the purpose of a stress test?',
                options: [
                    { label: 'A', value: 'To test how a portfolio holds up in bad scenarios' },
                    { label: 'B', value: 'To predict exactly what next year\'s return will be' },
                    { label: 'C', value: 'To find the cheapest fund within its category' },
                    { label: 'D', value: 'To lower the amount of tax you pay each year' },
                ],
                correctAnswer: 'A',
            },
            {
                id: 'st-q2',
                question: 'A portfolio is 60% stocks and 40% bonds. Stocks fall 30% and bonds fall 5%. What is the loss?',
                options: [
                    { label: 'A', value: '18%' },
                    { label: 'B', value: '20%' },
                    { label: 'C', value: '35%' },
                    { label: 'D', value: '30%' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'st-q3',
                question: 'About how far did the S&P 500 fall from peak to trough in the 2007 to 2009 financial crisis?',
                options: [
                    { label: 'A', value: 'About 10%' },
                    { label: 'B', value: 'About 25%' },
                    { label: 'C', value: 'About 57%' },
                    { label: 'D', value: 'About 90%' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'st-q4',
                question: 'What is sequence-of-returns risk?',
                options: [
                    { label: 'A', value: 'The risk that stock tickers appear in the wrong order' },
                    { label: 'B', value: 'The risk that fund fees keep rising in later years' },
                    { label: 'C', value: 'The risk of holding too much cash in retirement' },
                    { label: 'D', value: 'An early market drop hurts most during withdrawals' },
                ],
                correctAnswer: 'D',
            },
            {
                id: 'st-q5',
                question: 'Why can leverage hurt during a crisis?',
                options: [
                    { label: 'A', value: 'It can force you to sell at the worst time' },
                    { label: 'B', value: 'It reduces the fees you pay on every trade' },
                    { label: 'C', value: 'It guarantees that you will recover quickly' },
                    { label: 'D', value: 'It prevents any loss from ever occurring' },
                ],
                correctAnswer: 'A',
            },
        ],
    },
    {
        moduleSlug: 'tax-awareness',
        title: 'Tax-Aware Investing Quiz',
        questionCount: 5,
        passThreshold: 80,
        xpReward: 50,
        questions: [
            {
                id: 'tx-q1',
                question: 'In the US, how long must you hold an investment to qualify for a long-term capital gain?',
                options: [
                    { label: 'A', value: 'More than one year' },
                    { label: 'B', value: 'More than one day' },
                    { label: 'C', value: 'More than one week' },
                    { label: 'D', value: 'At least ten years' },
                ],
                correctAnswer: 'A',
            },
            {
                id: 'tx-q2',
                question: 'Generally, how are short-term capital gains taxed in the US?',
                options: [
                    { label: 'A', value: 'They are not taxed' },
                    { label: 'B', value: 'At the lowest rate only' },
                    { label: 'C', value: 'At ordinary income rates' },
                    { label: 'D', value: 'At a flat 1%' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'tx-q3',
                question: 'What is a key feature of Roth accounts?',
                options: [
                    { label: 'A', value: 'Contributions always lower your taxes in the year you make them' },
                    { label: 'B', value: 'Withdrawals are taxed twice, once going in and once coming out' },
                    { label: 'C', value: 'After-tax contributions, generally tax-free qualified withdrawals' },
                    { label: 'D', value: 'They have no rules about when or how money can be taken out' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'tx-q4',
                question: 'What is the wash-sale rule?',
                options: [
                    { label: 'A', value: 'It requires you to hold every investment for ten years before selling' },
                    { label: 'B', value: 'It disallows a loss if you rebuy the same investment within 30 days' },
                    { label: 'C', value: 'It bans investors from ever selling an investment at a loss' },
                    { label: 'D', value: 'It applies only to bonds held inside retirement accounts' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'tx-q5',
                question: 'What is tax-loss harvesting?',
                options: [
                    { label: 'A', value: 'Selling only your winning investments to avoid all taxes' },
                    { label: 'B', value: 'Moving your investment accounts to a foreign country' },
                    { label: 'C', value: 'Buying more of a falling stock without ever selling' },
                    { label: 'D', value: 'Selling an investment at a loss to offset capital gains' },
                ],
                correctAnswer: 'D',
            },
        ],
    },
    {
        moduleSlug: 'long-term-strategy',
        title: 'Long-Term Strategy Quiz',
        questionCount: 5,
        passThreshold: 80,
        xpReward: 50,
        questions: [
            {
                id: 'lt-q1',
                question: 'What is an investment policy statement?',
                options: [
                    { label: 'A', value: 'A written plan of goals, allocation, and rules' },
                    { label: 'B', value: 'A sales pitch prepared for you by a broker' },
                    { label: 'C', value: 'A tax form that must be filed every year' },
                    { label: 'D', value: 'A forecast of where stocks will go next year' },
                ],
                correctAnswer: 'A',
            },
            {
                id: 'lt-q2',
                question: 'On a $1,000,000 portfolio, what is the first-year withdrawal under the 4% rule?',
                options: [
                    { label: 'A', value: '$4,000' },
                    { label: 'B', value: '$40,000' },
                    { label: 'C', value: '$400,000' },
                    { label: 'D', value: '$100,000' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'lt-q3',
                question: 'Why is flexibility in withdrawals helpful?',
                options: [
                    { label: 'A', value: 'Spending less after a bad year helps it last' },
                    { label: 'B', value: 'Markets move in predictable and steady patterns' },
                    { label: 'C', value: 'Withdrawals have no effect on a portfolio\'s life' },
                    { label: 'D', value: 'It removes the effect of inflation on your costs' },
                ],
                correctAnswer: 'A',
            },
            {
                id: 'lt-q4',
                question: 'Which is the best way to keep investment costs from eroding returns?',
                options: [
                    { label: 'A', value: 'Trade as often as possible' },
                    { label: 'B', value: 'Ignore fees' },
                    { label: 'C', value: 'Pay for market forecasts' },
                    { label: 'D', value: 'Choose low-cost funds' },
                ],
                correctAnswer: 'D',
            },
            {
                id: 'lt-q5',
                question: 'What generally drives long-term investing success?',
                options: [
                    { label: 'A', value: 'Accurate predictions' },
                    { label: 'B', value: 'Constant trading' },
                    { label: 'C', value: 'Process and patience' },
                    { label: 'D', value: 'Following headlines' },
                ],
                correctAnswer: 'C',
            },
        ],
    },

    // ══════════════ MASTER MODULE QUIZZES ══════════════
    {
        moduleSlug: 'financial-statement-analysis',
        title: 'Financial Statement Analysis Quiz',
        questionCount: 10,
        passThreshold: 80,
        xpReward: 50,
        questions: [
            {
                id: 'fs-q1',
                question: 'Which statement shows what a company owns and owes at a single point in time?',
                options: [
                    { label: 'A', value: 'The balance sheet' },
                    { label: 'B', value: 'The income statement' },
                    { label: 'C', value: 'The cash flow statement' },
                    { label: 'D', value: 'The earnings call script' },
                ],
                correctAnswer: 'A',
            },
            {
                id: 'fs-q2',
                question: 'A company has a net margin of 10%, asset turnover of 0.8, and an equity multiplier of 2.5. What is its ROE under the DuPont framework?',
                options: [
                    { label: 'A', value: '8%' },
                    { label: 'B', value: '10%' },
                    { label: 'C', value: '25%' },
                    { label: 'D', value: '20%' },
                ],
                correctAnswer: 'D',
            },
            {
                id: 'fs-q3',
                question: 'Two firms both report an ROE of 18%. Firm X has a much higher equity multiplier. What does this suggest?',
                options: [
                    { label: 'A', value: 'The firm is more efficient operationally' },
                    { label: 'B', value: 'The firm relies more on leverage for its ROE' },
                    { label: 'C', value: 'The firm has a higher net margin' },
                    { label: 'D', value: 'The firm carries less debt than its peer' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'fs-q4',
                question: 'Operating cash flow is $500 million and capital expenditures are $200 million. What is free cash flow?',
                options: [
                    { label: 'A', value: '$200 million' },
                    { label: 'B', value: '$300 million' },
                    { label: 'C', value: '$500 million' },
                    { label: 'D', value: '$700 million' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'fs-q5',
                question: 'Which is a warning sign of weak earnings quality?',
                options: [
                    { label: 'A', value: 'Net income rising while operating cash flow falls' },
                    { label: 'B', value: 'Receivables growing more slowly than sales do' },
                    { label: 'C', value: 'Operating cash flow staying well above net income' },
                    { label: 'D', value: 'Margins holding steady across several years' },
                ],
                correctAnswer: 'A',
            },
            {
                id: 'fs-q6',
                question: 'EBIT is $120 million and interest expense is $30 million. What is the interest coverage ratio?',
                options: [
                    { label: 'A', value: '0.25 times' },
                    { label: 'B', value: '3.0 times' },
                    { label: 'C', value: '90 times' },
                    { label: 'D', value: '4.0 times' },
                ],
                correctAnswer: 'D',
            },
            {
                id: 'fs-q7',
                question: 'Why does the quick ratio exclude inventory?',
                options: [
                    { label: 'A', value: 'It is never counted as an asset' },
                    { label: 'B', value: 'It is always valued too high' },
                    { label: 'C', value: 'It can be hard to turn into cash quickly' },
                    { label: 'D', value: 'It is recorded as a liability instead' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'fs-q8',
                question: 'Under accrual accounting, when is revenue generally recorded?',
                options: [
                    { label: 'A', value: 'Only at the moment the cash is received' },
                    { label: 'B', value: 'At the end of every full decade' },
                    { label: 'C', value: 'When earned, even before cash arrives' },
                    { label: 'D', value: 'Whenever the share price moves higher' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'fs-q9',
                question: 'Which ratio tells you how many years of earnings it would take to repay net debt?',
                options: [
                    { label: 'A', value: 'Current ratio' },
                    { label: 'B', value: 'Gross margin' },
                    { label: 'C', value: 'Asset turnover' },
                    { label: 'D', value: 'Net debt to EBITDA' },
                ],
                correctAnswer: 'D',
            },
            {
                id: 'fs-q10',
                question: 'How do the three statements connect?',
                options: [
                    { label: 'A', value: 'The three statements are completely independent' },
                    { label: 'B', value: 'Only the balance sheet ever uses net income' },
                    { label: 'C', value: 'Net income feeds retained earnings; cash flow reconciles cash' },
                    { label: 'D', value: 'The cash flow statement replaces the income statement' },
                ],
                correctAnswer: 'C',
            },
        ],
    },
    {
        moduleSlug: 'fixed-income-analysis',
        title: 'Fixed Income Analysis Quiz',
        questionCount: 10,
        passThreshold: 80,
        xpReward: 50,
        questions: [
            {
                id: 'fi-q1',
                question: 'A $1,000 par bond with a 5% coupon trades at $950. What is its current yield?',
                options: [
                    { label: 'A', value: '5.00%' },
                    { label: 'B', value: '4.75%' },
                    { label: 'C', value: 'About 5.26%' },
                    { label: 'D', value: 'About 5.50%' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'fi-q2',
                question: 'A bond trades at a discount to par. How does its YTM compare with its coupon rate?',
                options: [
                    { label: 'A', value: 'YTM is below the coupon rate' },
                    { label: 'B', value: 'YTM equals the coupon rate' },
                    { label: 'C', value: 'They are unrelated' },
                    { label: 'D', value: 'YTM is above the coupon rate' },
                ],
                correctAnswer: 'D',
            },
            {
                id: 'fi-q3',
                question: 'A bond has a modified duration of 7. If yields rise 1 percentage point, the price should change by about:',
                options: [
                    { label: 'A', value: 'Rise 7%' },
                    { label: 'B', value: 'Fall 1%' },
                    { label: 'C', value: 'Fall 7%' },
                    { label: 'D', value: 'Fall 0.7%' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'fi-q4',
                question: 'Which bond is generally most sensitive to interest rate changes?',
                options: [
                    { label: 'A', value: 'A 2-year bond with a high coupon' },
                    { label: 'B', value: 'A 30-year zero-coupon bond' },
                    { label: 'C', value: 'A 5-year floating-rate note' },
                    { label: 'D', value: 'A 1-year Treasury bill' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'fi-q5',
                question: 'What does positive convexity do for a bond investor?',
                options: [
                    { label: 'A', value: 'Prices beat the duration estimate either way' },
                    { label: 'B', value: 'It removes all interest rate risk from a bond' },
                    { label: 'C', value: 'It guarantees that a bond never falls in price' },
                    { label: 'D', value: 'It makes duration irrelevant for every bond' },
                ],
                correctAnswer: 'A',
            },
            {
                id: 'fi-q6',
                question: 'A corporate bond yields 6.0% and a comparable Treasury yields 4.2%. What is the credit spread?',
                options: [
                    { label: 'A', value: '18 basis points' },
                    { label: 'B', value: '180 basis points' },
                    { label: 'C', value: '1.8 basis points' },
                    { label: 'D', value: '1,020 basis points' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'fi-q7',
                question: 'On the S&P scale, what is the lowest rating still considered investment grade?',
                options: [
                    { label: 'A', value: 'BB+' },
                    { label: 'B', value: 'A-' },
                    { label: 'C', value: 'CCC' },
                    { label: 'D', value: 'BBB-' },
                ],
                correctAnswer: 'D',
            },
            {
                id: 'fi-q8',
                question: 'What typically happens to credit spreads in a recession?',
                options: [
                    { label: 'A', value: 'They narrow toward zero as risk rises' },
                    { label: 'B', value: 'They stay fixed regardless of the economy' },
                    { label: 'C', value: 'They widen as default risk rises' },
                    { label: 'D', value: 'They turn negative as defaults increase' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'fi-q9',
                question: 'What does an inverted yield curve look like?',
                options: [
                    { label: 'A', value: 'Long-term yields are higher than short-term yields' },
                    { label: 'B', value: 'Short-term yields are higher than long-term yields' },
                    { label: 'C', value: 'All yields are exactly equal' },
                    { label: 'D', value: 'Yields fall as prices fall' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'fi-q10',
                question: 'What does the liquidity preference view say about the yield curve?',
                options: [
                    { label: 'A', value: 'Investors want extra yield for locking money up longer' },
                    { label: 'B', value: 'Long-term rates are always lower than short rates' },
                    { label: 'C', value: 'Short-term rates are set by the stock market' },
                    { label: 'D', value: 'The curve is random and carries no real meaning' },
                ],
                correctAnswer: 'A',
            },
        ],
    },
    {
        moduleSlug: 'options-and-derivatives',
        title: 'Options and Derivatives Quiz',
        questionCount: 10,
        passThreshold: 80,
        xpReward: 50,
        questions: [
            {
                id: 'od-q1',
                question: 'What does a call option give the buyer?',
                options: [
                    { label: 'A', value: 'The obligation to buy at the strike price' },
                    { label: 'B', value: 'The right to sell at the strike price' },
                    { label: 'C', value: 'A guaranteed profit if the stock rises' },
                    { label: 'D', value: 'The right to buy at the strike price' },
                ],
                correctAnswer: 'D',
            },
            {
                id: 'od-q2',
                question: 'You buy a $50 strike call for a $3 premium. What is your breakeven at expiry?',
                options: [
                    { label: 'A', value: '$47' },
                    { label: 'B', value: '$50' },
                    { label: 'C', value: '$53' },
                    { label: 'D', value: '$3' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'od-q3',
                question: 'You bought that same call. The stock finishes at $58. What is your profit per share?',
                options: [
                    { label: 'A', value: '$8' },
                    { label: 'B', value: '$3' },
                    { label: 'C', value: '$5' },
                    { label: 'D', value: '$11' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'od-q4',
                question: 'What is the maximum loss for the buyer of an option?',
                options: [
                    { label: 'A', value: 'Unlimited' },
                    { label: 'B', value: 'The premium paid' },
                    { label: 'C', value: 'The strike price' },
                    { label: 'D', value: 'Nothing at all' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'od-q5',
                question: 'A $50 call is trading with the stock at $55. How much intrinsic value does it have?',
                options: [
                    { label: 'A', value: '$0' },
                    { label: 'B', value: '$50' },
                    { label: 'C', value: '$5' },
                    { label: 'D', value: '$55' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'od-q6',
                question: 'What happens to option prices when volatility rises, all else equal?',
                options: [
                    { label: 'A', value: 'Calls and puts both become more expensive' },
                    { label: 'B', value: 'Calls rise while puts fall in price' },
                    { label: 'C', value: 'Calls and puts both become cheaper' },
                    { label: 'D', value: 'Neither calls nor puts change in price' },
                ],
                correctAnswer: 'A',
            },
            {
                id: 'od-q7',
                question: 'A call has a delta of 0.5. The stock rises $2. About how much should the option gain?',
                options: [
                    { label: 'A', value: '$0.50' },
                    { label: 'B', value: '$2' },
                    { label: 'C', value: '$4' },
                    { label: 'D', value: '$1' },
                ],
                correctAnswer: 'D',
            },
            {
                id: 'od-q8',
                question: 'Which Greek measures the daily loss of option value from time passing?',
                options: [
                    { label: 'A', value: 'Delta' },
                    { label: 'B', value: 'Vega' },
                    { label: 'C', value: 'Gamma' },
                    { label: 'D', value: 'Theta' },
                ],
                correctAnswer: 'D',
            },
            {
                id: 'od-q9',
                question: 'Which strategy involves owning the stock and selling a call against it?',
                options: [
                    { label: 'A', value: 'A protective put' },
                    { label: 'B', value: 'A covered call' },
                    { label: 'C', value: 'A naked call' },
                    { label: 'D', value: 'A straddle' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'od-q10',
                question: 'Why is selling an uncovered (naked) call so risky?',
                options: [
                    { label: 'A', value: 'The stock can rise without limit, so losses are unlimited' },
                    { label: 'B', value: 'The seller must repay the whole premium at once' },
                    { label: 'C', value: 'Calls always expire on the day after they are sold' },
                    { label: 'D', value: 'The seller can never receive any premium at all' },
                ],
                correctAnswer: 'A',
            },
        ],
    },
    {
        moduleSlug: 'factor-investing',
        title: 'Factor Investing Quiz',
        questionCount: 10,
        passThreshold: 80,
        xpReward: 50,
        questions: [
            {
                id: 'fa-q1',
                question: 'Which three factors were in the original Fama-French model?',
                options: [
                    { label: 'A', value: 'Market, momentum, and quality' },
                    { label: 'B', value: 'Size, income, and growth' },
                    { label: 'C', value: 'Market, size, and value' },
                    { label: 'D', value: 'Value, volatility, and yield' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'fa-q2',
                question: 'Risk-free rate 3%, beta 1.2, expected market return 8%. What is the CAPM expected return?',
                options: [
                    { label: 'A', value: '8%' },
                    { label: 'B', value: '9.6%' },
                    { label: 'C', value: '11%' },
                    { label: 'D', value: '9%' },
                ],
                correctAnswer: 'D',
            },
            {
                id: 'fa-q3',
                question: 'Risk-free rate 2%, beta 0.8, expected market return 9%. What is the CAPM expected return?',
                options: [
                    { label: 'A', value: '7.2%' },
                    { label: 'B', value: '8.2%' },
                    { label: 'C', value: '7.6%' },
                    { label: 'D', value: '5.6%' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'fa-q4',
                question: 'What does a stock beta of 1.2 mean?',
                options: [
                    { label: 'A', value: 'It moves exactly 1.2% in every single year' },
                    { label: 'B', value: 'It moves about 20% more than the market' },
                    { label: 'C', value: 'It never falls when the market is down' },
                    { label: 'D', value: 'It moves in the opposite direction to the market' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'fa-q5',
                question: 'What is alpha?',
                options: [
                    { label: 'A', value: 'Return beyond what its risk predicts' },
                    { label: 'B', value: 'Any return that happens to be above zero' },
                    { label: 'C', value: 'A measure that is identical to beta itself' },
                    { label: 'D', value: 'The same thing as the risk-free rate' },
                ],
                correctAnswer: 'A',
            },
            {
                id: 'fa-q6',
                question: 'Which factor strategy buys recent winners and avoids recent losers?',
                options: [
                    { label: 'A', value: 'Value' },
                    { label: 'B', value: 'Quality' },
                    { label: 'C', value: 'Momentum' },
                    { label: 'D', value: 'Low volatility' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'fa-q7',
                question: 'What is a major risk of momentum strategies?',
                options: [
                    { label: 'A', value: 'Sharp crashes when trends reverse' },
                    { label: 'B', value: 'It never loses money in any period' },
                    { label: 'C', value: 'It only works for government bonds' },
                    { label: 'D', value: 'It is banned in most major markets' },
                ],
                correctAnswer: 'A',
            },
            {
                id: 'fa-q8',
                question: 'Which describes the quality factor?',
                options: [
                    { label: 'A', value: 'Backtests are illegal in every major market' },
                    { label: 'B', value: 'Factors cannot be measured with any real data' },
                    { label: 'C', value: 'Real market data never contains any patterns at all' },
                    { label: 'D', value: 'Thousands of ideas get tested, so some win by chance' },
                ],
                correctAnswer: 'D',
            },
            {
                id: 'fa-q9',
                question: 'Why should you be suspicious of a factor backtest with no sensible economic reason?',
                options: [
                    { label: 'A', value: 'The factor stops being published by researchers' },
                    { label: 'B', value: 'Funds begin holding too few individual stocks' },
                    { label: 'C', value: 'All fees disappear for the investors involved' },
                    { label: 'D', value: 'Too much money chases it and the premium shrinks' },
                ],
                correctAnswer: 'D',
            },
            {
                id: 'fa-q10',
                question: 'What does factor crowding mean?',
                options: [
                    { label: 'A', value: 'Favoring only the very cheapest stocks around' },
                    { label: 'B', value: 'Favoring profitable firms with steady earnings' },
                    { label: 'C', value: 'Favoring the smallest companies by market size' },
                    { label: 'D', value: 'Favoring whichever stocks have gained recently' },
                ],
                correctAnswer: 'B',
            },
        ],
    },
    {
        moduleSlug: 'global-markets',
        title: 'Global Markets and Currency Quiz',
        questionCount: 10,
        passThreshold: 80,
        xpReward: 50,
        questions: [
            {
                id: 'gm-q1',
                question: 'What is home bias?',
                options: [
                    { label: 'A', value: 'Preferring only foreign assets over domestic ones' },
                    { label: 'B', value: 'Holding far more domestic assets than global weights imply' },
                    { label: 'C', value: 'Buying real homes in place of buying stocks' },
                    { label: 'D', value: 'Avoiding every possible kind of equity investment' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'gm-q2',
                question: 'A foreign stock gains 10% locally, but the foreign currency falls 6% against the dollar. What is the dollar return?',
                options: [
                    { label: 'A', value: '4.0%' },
                    { label: 'B', value: '10%' },
                    { label: 'C', value: '16.6%' },
                    { label: 'D', value: '3.4%' },
                ],
                correctAnswer: 'D',
            },
            {
                id: 'gm-q3',
                question: 'A foreign stock gains 8% locally and the foreign currency rises 5% against the dollar. What is the dollar return?',
                options: [
                    { label: 'A', value: '3%' },
                    { label: 'B', value: '13.4%' },
                    { label: 'C', value: '13%' },
                    { label: 'D', value: '40%' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'gm-q4',
                question: 'What mainly drives the cost of hedging currency risk with forwards?',
                options: [
                    { label: 'A', value: 'The stock\'s own expected earnings growth rate' },
                    { label: 'B', value: 'The age and the income level of the investor' },
                    { label: 'C', value: 'The interest rate gap between the two currencies' },
                    { label: 'D', value: 'The opening hours of the local stock exchange' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'gm-q5',
                question: 'Does currency hedging protect against the foreign stock itself falling?',
                options: [
                    { label: 'A', value: 'No, it only trims exchange rate swings' },
                    { label: 'B', value: 'Yes, it fully protects against any loss' },
                    { label: 'C', value: 'Yes, but only when the asset is a bond' },
                    { label: 'D', value: 'Yes, provided it is repeated each month' },
                ],
                correctAnswer: 'A',
            },
            {
                id: 'gm-q6',
                question: 'What is a major drawback of emerging markets?',
                options: [
                    { label: 'A', value: 'Slower population growth than developed markets' },
                    { label: 'B', value: 'Weaker governance and thinner liquidity' },
                    { label: 'C', value: 'A complete lack of any export industries' },
                    { label: 'D', value: 'Fixed and guaranteed returns every year' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'gm-q7',
                question: 'Why does faster economic growth not guarantee higher stock returns?',
                options: [
                    { label: 'A', value: 'Growth always lowers corporate profit margins' },
                    { label: 'B', value: 'Stock markets ignore the economy entirely' },
                    { label: 'C', value: 'Returns are decided by central governments' },
                    { label: 'D', value: 'Prices may already reflect the expected growth' },
                ],
                correctAnswer: 'D',
            },
            {
                id: 'gm-q8',
                question: 'What does an ADR let a US investor do?',
                options: [
                    { label: 'A', value: 'Avoiding all currency risk completely and forever' },
                    { label: 'B', value: 'Owning only foreign government bonds in dollars' },
                    { label: 'C', value: 'Buying foreign shares on US exchanges in dollars' },
                    { label: 'D', value: 'Trading only outside of normal market hours' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'gm-q9',
                question: 'What is a currency peg?',
                options: [
                    { label: 'A', value: 'They tend to rise, so diversification helps less' },
                    { label: 'B', value: 'They fall to exactly zero in every crisis period' },
                    { label: 'C', value: 'They always turn negative during every crisis' },
                    { label: 'D', value: 'They stay exactly constant at all times' },
                ],
                correctAnswer: 'A',
            },
            {
                id: 'gm-q10',
                question: 'What typically happens to correlations between markets in a global crisis?',
                options: [
                    { label: 'A', value: 'A currency that floats freely on the market' },
                    { label: 'B', value: 'A special tax charged on all exports' },
                    { label: 'C', value: 'A type of corporate bond with a fixed coupon' },
                    { label: 'D', value: 'A government fixes its rate to another currency' },
                ],
                correctAnswer: 'D',
            },
        ],
    },
    {
        moduleSlug: 'alternative-investments',
        title: 'Alternative Investments Quiz',
        questionCount: 10,
        passThreshold: 80,
        xpReward: 50,
        questions: [
            {
                id: 'al-q1',
                question: 'What share of taxable income must a US REIT generally distribute to shareholders?',
                options: [
                    { label: 'A', value: 'At least 50%' },
                    { label: 'B', value: 'At least 90%' },
                    { label: 'C', value: 'At least 10%' },
                    { label: 'D', value: '100% with no exceptions' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'al-q2',
                question: 'How are rising interest rates typically felt by REITs?',
                options: [
                    { label: 'A', value: 'REITs become entirely free of any kind of risk' },
                    { label: 'B', value: 'Borrowing costs rise and yields look less attractive' },
                    { label: 'C', value: 'Property values always jump higher all at once' },
                    { label: 'D', value: 'Dividend payments become legally mandatory for all' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'al-q3',
                question: 'What is a leveraged buyout?',
                options: [
                    { label: 'A', value: 'Buying a company using only your own cash' },
                    { label: 'B', value: 'Selling a company directly to its customers' },
                    { label: 'C', value: 'Buying a company with a lot of borrowed money' },
                    { label: 'D', value: 'Listing a company for trading on an exchange' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'al-q4',
                question: 'What is the J-curve in private equity?',
                options: [
                    { label: 'A', value: 'Returns are always highest in the first year' },
                    { label: 'B', value: 'Returns are identical in every single year held' },
                    { label: 'C', value: 'Losses only ever show up at the very end' },
                    { label: 'D', value: 'Returns start negative, then rise as deals mature' },
                ],
                correctAnswer: 'D',
            },
            {
                id: 'al-q5',
                question: 'What do capital calls mean for a private equity investor?',
                options: [
                    { label: 'A', value: 'The fund requests committed money over time' },
                    { label: 'B', value: 'The fund returns all cash on the first day' },
                    { label: 'C', value: 'Investors can withdraw their money any time' },
                    { label: 'D', value: 'Fund shares trade on an exchange every day' },
                ],
                correctAnswer: 'A',
            },
            {
                id: 'al-q6',
                question: 'Which hedge fund strategy trades around mergers and bankruptcies?',
                options: [
                    { label: 'A', value: 'Market neutral' },
                    { label: 'B', value: 'Global macro' },
                    { label: 'C', value: 'Long-only equity' },
                    { label: 'D', value: 'Event-driven' },
                ],
                correctAnswer: 'D',
            },
            {
                id: 'al-q7',
                question: 'What is survivorship bias in hedge fund data?',
                options: [
                    { label: 'A', value: 'Failed funds drop out, so results look too good' },
                    { label: 'B', value: 'Every fund survives to report its results' },
                    { label: 'C', value: 'Only the largest funds are allowed to report' },
                    { label: 'D', value: 'Fees are hidden from the published results' },
                ],
                correctAnswer: 'A',
            },
            {
                id: 'al-q8',
                question: 'A commodity futures curve is in contango. What does this usually mean for rolling contracts?',
                options: [
                    { label: 'A', value: 'A positive roll yield that boosts returns' },
                    { label: 'B', value: 'A negative roll yield that drags on returns' },
                    { label: 'C', value: 'No cost at all to roll contracts forward' },
                    { label: 'D', value: 'Futures contracts stop trading altogether' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'al-q9',
                question: 'Which is the biggest due diligence red flag?',
                options: [
                    { label: 'A', value: 'A clearly explained and audited strategy' },
                    { label: 'B', value: 'Fully disclosed fees and withdrawal terms' },
                    { label: 'C', value: 'Smooth, high returns that are hard to explain' },
                    { label: 'D', value: 'An independent administrator and auditor' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'al-q10',
                question: 'Why does manager selection matter more in private equity than in public markets?',
                options: [
                    { label: 'A', value: 'All managers deliver nearly the same result' },
                    { label: 'B', value: 'Fees are always zero for every manager' },
                    { label: 'C', value: 'The gap between top and bottom managers is huge' },
                    { label: 'D', value: 'Returns are guaranteed by the fund sponsor' },
                ],
                correctAnswer: 'C',
            },
        ],
    },
    {
        moduleSlug: 'advanced-portfolio-management',
        title: 'Advanced Portfolio Management Quiz',
        questionCount: 10,
        passThreshold: 80,
        xpReward: 50,
        questions: [
            {
                id: 'pm-q1',
                question: 'A 95% one-day VaR of $1 million means:',
                options: [
                    { label: 'A', value: 'A 5% chance of losing over $1 million in a day' },
                    { label: 'B', value: 'No chance at all of losing over $1 million' },
                    { label: 'C', value: 'A guaranteed $1 million loss on every single day' },
                    { label: 'D', value: 'A 95% chance that any given day ends in a loss' },
                ],
                correctAnswer: 'A',
            },
            {
                id: 'pm-q2',
                question: 'What does expected shortfall measure?',
                options: [
                    { label: 'A', value: 'The best gain you can expect in a given year' },
                    { label: 'B', value: 'The same figure as the risk-free rate of return' },
                    { label: 'C', value: 'The simple average of all daily returns combined' },
                    { label: 'D', value: 'The average loss on days beyond the VaR level' },
                ],
                correctAnswer: 'D',
            },
            {
                id: 'pm-q3',
                question: 'What is a key limitation of VaR?',
                options: [
                    { label: 'A', value: 'It always overstates the true level of risk faced' },
                    { label: 'B', value: 'It can only be applied to bond portfolios alone' },
                    { label: 'C', value: 'It does not show how bad losses get past the cutoff' },
                    { label: 'D', value: 'It predicts the exact size of every single loss' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'pm-q4',
                question: 'An active return of 2% with a tracking error of 4% gives an information ratio of:',
                options: [
                    { label: 'A', value: '0.5' },
                    { label: 'B', value: '2.0' },
                    { label: 'C', value: '0.08' },
                    { label: 'D', value: '8.0' },
                ],
                correctAnswer: 'A',
            },
            {
                id: 'pm-q5',
                question: 'An active return of 3% with a tracking error of 6% gives an information ratio of:',
                options: [
                    { label: 'A', value: '2.0' },
                    { label: 'B', value: '0.5' },
                    { label: 'C', value: '0.18' },
                    { label: 'D', value: '18' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'pm-q6',
                question: 'Which ratio uses only downside deviation?',
                options: [
                    { label: 'A', value: 'The Sharpe ratio' },
                    { label: 'B', value: 'The Treynor ratio' },
                    { label: 'C', value: 'The information ratio' },
                    { label: 'D', value: 'The Sortino ratio' },
                ],
                correctAnswer: 'D',
            },
            {
                id: 'pm-q7',
                question: 'The Treynor ratio divides excess return by what?',
                options: [
                    { label: 'A', value: 'Standard deviation' },
                    { label: 'B', value: 'Beta' },
                    { label: 'C', value: 'Tracking error' },
                    { label: 'D', value: 'Expense ratio' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'pm-q8',
                question: 'What is the purpose of liability-driven investing?',
                options: [
                    { label: 'A', value: 'Maximizing profit from frequent short-term trading' },
                    { label: 'B', value: 'Avoiding every possible kind of bond investment' },
                    { label: 'C', value: 'Building a portfolio to match future obligations' },
                    { label: 'D', value: 'Copying the exact holdings of a stock index fund' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'pm-q9',
                question: 'In goals-based investing, what does the safety bucket hold?',
                options: [
                    { label: 'A', value: 'Money for big wishes held in risky assets' },
                    { label: 'B', value: 'Only shares in the investor\'s own employer' },
                    { label: 'C', value: 'Money for essential needs held in low-risk assets' },
                    { label: 'D', value: 'Money that must never be spent for any reason' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'pm-q10',
                question: 'Which law made registered investment advisers fiduciaries?',
                options: [
                    { label: 'A', value: 'The Securities Act of 1999' },
                    { label: 'B', value: 'The Truth in Lending Act of 1968' },
                    { label: 'C', value: 'Regulation Best Interest of 2020' },
                    { label: 'D', value: 'The Investment Advisers Act of 1940' },
                ],
                correctAnswer: 'D',
            },
        ],
    },
];

// ============================================
// STEP 5 — LEVEL QUIZZES DATA
// One final quiz per level — 10 questions
// Must score 80%+ to unlock next level
// ============================================

const levelQuizzesData = [
    {
        levelSlug: 'beginner',
        title: 'Beginner Level Final Quiz',
        questionCount: 10,
        passThreshold: 80,
        xpReward: 200,
        questions: [
            {
                id: 'blq-q1',
                question: 'What is the primary purpose of a budget?',
                options: [
                    { label: 'A', value: 'To restrict spending completely' },
                    { label: 'B', value: 'To plan where your money goes' },
                    { label: 'C', value: 'To track investments only' },
                    { label: 'D', value: 'To calculate taxes' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'blq-q2',
                question: 'What does compound interest do?',
                options: [
                    { label: 'A', value: 'Charges you extra bank fees' },
                    { label: 'B', value: 'Pays interest on your principal and accumulated interest' },
                    { label: 'C', value: 'Reduces your tax bill' },
                    { label: 'D', value: 'Only applies to savings accounts' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'blq-q3',
                question: 'What is a stock?',
                options: [
                    { label: 'A', value: 'A loan to a government' },
                    { label: 'B', value: 'A share of ownership in a company' },
                    { label: 'C', value: 'A type of savings account' },
                    { label: 'D', value: 'An insurance policy' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'blq-q4',
                question: 'What is a bond?',
                options: [
                    { label: 'A', value: 'Ownership in a company' },
                    { label: 'B', value: 'A loan you give to a company or government' },
                    { label: 'C', value: 'A retirement account' },
                    { label: 'D', value: 'A mutual fund' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'blq-q5',
                question: 'How many months of expenses should an emergency fund cover?',
                options: [
                    { label: 'A', value: '1 month' },
                    { label: 'B', value: '3 to 6 months' },
                    { label: 'C', value: '12 months' },
                    { label: 'D', value: '2 years' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'blq-q6',
                question: 'What does the 50/30/20 rule allocate 20% to?',
                options: [
                    { label: 'A', value: 'Entertainment' },
                    { label: 'B', value: 'Food and housing' },
                    { label: 'C', value: 'Savings and debt repayment' },
                    { label: 'D', value: 'Clothing' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'blq-q7',
                question: 'Why is inflation a risk even for cash savings?',
                options: [
                    { label: 'A', value: 'Banks can lose your cash' },
                    { label: 'B', value: 'Rising prices reduce the purchasing power of your money' },
                    { label: 'C', value: 'Cash earns negative interest' },
                    { label: 'D', value: 'Inflation only affects stocks' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'blq-q8',
                question: 'What makes US Treasury bonds unique?',
                options: [
                    { label: 'A', value: 'They offer the highest returns' },
                    { label: 'B', value: 'They are tax-free always' },
                    { label: 'C', value: 'They are considered the safest investment in the world' },
                    { label: 'D', value: 'They are backed by gold' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'blq-q9',
                question: 'What does a long time horizon allow an investor to do?',
                options: [
                    { label: 'A', value: 'Guarantee profits' },
                    { label: 'B', value: 'Take on more risk because there is time to recover' },
                    { label: 'C', value: 'Avoid all taxes' },
                    { label: 'D', value: 'Skip diversification' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'blq-q10',
                question: 'What is the best description of an ideal portfolio?',
                options: [
                    { label: 'A', value: 'The highest returning portfolio' },
                    { label: 'B', value: 'The safest portfolio possible' },
                    { label: 'C', value: 'The portfolio you can stick with through market ups and downs' },
                    { label: 'D', value: 'The portfolio recommended by TV experts' },
                ],
                correctAnswer: 'C',
            },
        ],
    },

    // ══════════════ INTERMEDIATE / ADVANCED / EXPERT LEVEL QUIZZES ══════════════
    {
        levelSlug: 'intermediate',
        title: 'Intermediate Level Final Quiz',
        questionCount: 10,
        passThreshold: 80,
        xpReward: 200,
        questions: [
            {
                id: 'ilq-q1',
                question: 'Which factor is most important when choosing between stocks and bonds for a goal?',
                options: [
                    { label: 'A', value: 'Which asset was best last year' },
                    { label: 'B', value: 'What a friend recommends' },
                    { label: 'C', value: 'How soon you will need the money' },
                    { label: 'D', value: 'The price of a single share' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'ilq-q2',
                question: 'What does cash in a portfolio mainly provide?',
                options: [
                    { label: 'A', value: 'The highest long-term returns of any asset class' },
                    { label: 'B', value: 'Complete protection against all forms of inflation' },
                    { label: 'C', value: 'Regular dividend payments from large companies' },
                    { label: 'D', value: 'Safety and easy access, but limited growth' },
                ],
                correctAnswer: 'D',
            },
            {
                id: 'ilq-q3',
                question: 'Which statement about index ETFs is most accurate?',
                options: [
                    { label: 'A', value: 'They usually have low fees and track an index' },
                    { label: 'B', value: 'They guarantee they will beat the market each year' },
                    { label: 'C', value: 'They can only be bought once per day after close' },
                    { label: 'D', value: 'They hold the shares of just a single company' },
                ],
                correctAnswer: 'A',
            },
            {
                id: 'ilq-q4',
                question: 'Why does a small difference in expense ratio matter?',
                options: [
                    { label: 'A', value: 'Fees only apply to funds during bear markets' },
                    { label: 'B', value: 'Fees are fully refunded to investors each year' },
                    { label: 'C', value: 'Fees compound and reduce long-term returns' },
                    { label: 'D', value: 'Fees only affect funds that hold bonds' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'ilq-q5',
                question: 'Which statement about market cycles is true?',
                options: [
                    { label: 'A', value: 'They follow an exact schedule that never changes' },
                    { label: 'B', value: 'They are easier to explain afterward than predict' },
                    { label: 'C', value: 'Bear markets never end once they have begun' },
                    { label: 'D', value: 'Only professional investors ever experience them' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'ilq-q6',
                question: 'Investing $200 every month regardless of price is called...',
                options: [
                    { label: 'A', value: 'Tactical market timing' },
                    { label: 'B', value: 'Dollar-cost averaging' },
                    { label: 'C', value: 'Systematic short selling' },
                    { label: 'D', value: 'Threshold rebalancing' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'ilq-q7',
                question: 'Holdings in a portfolio all fall together during a crisis. What does this show?',
                options: [
                    { label: 'A', value: 'Diversification always works perfectly in a crisis' },
                    { label: 'B', value: 'The portfolio has no risk of any kind' },
                    { label: 'C', value: 'Diversification helps less when correlations rise' },
                    { label: 'D', value: 'Bonds should never be held in a portfolio' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'ilq-q8',
                question: 'Which risk is reduced by owning many different companies?',
                options: [
                    { label: 'A', value: 'The risk of the entire market falling' },
                    { label: 'B', value: 'The risk of a recession' },
                    { label: 'C', value: 'The risk of rising prices' },
                    { label: 'D', value: 'Company-specific risk' },
                ],
                correctAnswer: 'D',
            },
            {
                id: 'ilq-q9',
                question: 'Why do investors rebalance?',
                options: [
                    { label: 'A', value: 'To maximize the amount of trading activity' },
                    { label: 'B', value: 'To keep risk close to their chosen level' },
                    { label: 'C', value: 'To predict when the next bull market begins' },
                    { label: 'D', value: 'To make sure they never sell a winning holding' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'ilq-q10',
                question: 'Which account type generally avoids an immediate tax bill when you rebalance?',
                options: [
                    { label: 'A', value: 'A tax-advantaged account, such as an IRA or 401(k)' },
                    { label: 'B', value: 'A regular taxable brokerage account with large gains' },
                    { label: 'C', value: 'Any account that has been held for under a day' },
                    { label: 'D', value: 'An account that currently holds no investments' },
                ],
                correctAnswer: 'A',
            },
        ],
    },
    {
        levelSlug: 'advanced',
        title: 'Advanced Level Final Quiz',
        questionCount: 10,
        passThreshold: 80,
        xpReward: 200,
        questions: [
            {
                id: 'alq-q1',
                question: 'Why do investors keep most of a portfolio in a diversified core?',
                options: [
                    { label: 'A', value: 'To avoid holding any stocks inside the portfolio core' },
                    { label: 'B', value: 'To capture market returns cheaply and limit bad bets' },
                    { label: 'C', value: 'To guarantee beating the market in every single year' },
                    { label: 'D', value: 'To make sure the portfolio never has to be rebalanced' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'alq-q2',
                question: 'What does a higher Sharpe ratio indicate?',
                options: [
                    { label: 'A', value: 'Higher fees charged by the fund manager' },
                    { label: 'B', value: 'Less diversification across asset classes' },
                    { label: 'C', value: 'A larger tax bill at the end of the year' },
                    { label: 'D', value: 'More return for each unit of risk' },
                ],
                correctAnswer: 'D',
            },
            {
                id: 'alq-q3',
                question: 'Why can a great company still be a poor investment?',
                options: [
                    { label: 'A', value: 'You may pay too much for it' },
                    { label: 'B', value: 'Great companies never grow' },
                    { label: 'C', value: 'Prices always equal value' },
                    { label: 'D', value: 'Dividends are not allowed' },
                ],
                correctAnswer: 'A',
            },
            {
                id: 'alq-q4',
                question: '$1,000 received in 3 years, discounted at 8% per year, is worth about...',
                options: [
                    { label: 'A', value: '$1,080 today' },
                    { label: 'B', value: '$1,260 today' },
                    { label: 'C', value: '$794 today' },
                    { label: 'D', value: '$920 today' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'alq-q5',
                question: 'Which statement best reflects the critics of technical analysis?',
                options: [
                    { label: 'A', value: 'Charts are always accurate in every type of market' },
                    { label: 'B', value: 'Past prices may not reliably predict the future' },
                    { label: 'C', value: 'Trading volume has no meaning for prices' },
                    { label: 'D', value: 'Patterns on a chart never appear at all' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'alq-q6',
                question: 'A price move on high volume is generally seen as...',
                options: [
                    { label: 'A', value: 'More meaningful than the same move on low volume' },
                    { label: 'B', value: 'Less meaningful than the same move on low volume' },
                    { label: 'C', value: 'Always a mistake made by inexperienced traders' },
                    { label: 'D', value: 'Illegal under securities rules in most markets' },
                ],
                correctAnswer: 'A',
            },
            {
                id: 'alq-q7',
                question: 'Why is limiting large losses so important?',
                options: [
                    { label: 'A', value: 'Gains are always taxed at a higher rate than losses' },
                    { label: 'B', value: 'Losses are automatically refunded by brokers' },
                    { label: 'C', value: 'Small losses can never be recovered at all' },
                    { label: 'D', value: 'Deep losses need much larger gains to recover' },
                ],
                correctAnswer: 'D',
            },
            {
                id: 'alq-q8',
                question: 'Which is a simple way to protect a portfolio from big drops?',
                options: [
                    { label: 'A', value: 'Putting the entire portfolio into one stock' },
                    { label: 'B', value: 'Borrowing money to invest even more' },
                    { label: 'C', value: 'Holding bonds or cash alongside stocks' },
                    { label: 'D', value: 'Ignoring how large each position becomes' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'alq-q9',
                question: 'When the central bank raises interest rates, what is the typical effect on borrowing costs?',
                options: [
                    { label: 'A', value: 'They fall' },
                    { label: 'B', value: 'They disappear' },
                    { label: 'C', value: 'They rise' },
                    { label: 'D', value: 'They stay fixed forever' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'alq-q10',
                question: 'A 5% return in a year with 3% inflation is a real return of about...',
                options: [
                    { label: 'A', value: '8%' },
                    { label: 'B', value: '3%' },
                    { label: 'C', value: '5%' },
                    { label: 'D', value: '2%' },
                ],
                correctAnswer: 'D',
            },
        ],
    },
    {
        levelSlug: 'expert',
        title: 'Expert Level Final Quiz',
        questionCount: 10,
        passThreshold: 80,
        xpReward: 200,
        questions: [
            {
                id: 'elq-q1',
                question: 'Which behavior is an example of overconfidence?',
                options: [
                    { label: 'A', value: 'Frequent trading because you can outguess the market' },
                    { label: 'B', value: 'Following a written plan through every market cycle' },
                    { label: 'C', value: 'Rebalancing on a fixed schedule, whatever the news' },
                    { label: 'D', value: 'Diversifying broadly across many asset classes' },
                ],
                correctAnswer: 'A',
            },
            {
                id: 'elq-q2',
                question: 'Investors buy more simply because everyone else is buying. This is called...',
                options: [
                    { label: 'A', value: 'Position sizing' },
                    { label: 'B', value: 'Rebalancing' },
                    { label: 'C', value: 'Herd behavior' },
                    { label: 'D', value: 'Stress testing' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'elq-q3',
                question: 'Roughly how far did the Nasdaq Composite fall from its March 2000 peak to October 2002?',
                options: [
                    { label: 'A', value: 'About 10%' },
                    { label: 'B', value: 'About 30%' },
                    { label: 'C', value: 'About 5%' },
                    { label: 'D', value: 'About 78%' },
                ],
                correctAnswer: 'D',
            },
            {
                id: 'elq-q4',
                question: 'Performance attribution helps you understand...',
                options: [
                    { label: 'A', value: 'How much tax will be owed on all of the portfolio\'s gains' },
                    { label: 'B', value: 'What next quarter\'s return is going to be' },
                    { label: 'C', value: 'Which brokerage firm charges the lowest fees' },
                    { label: 'D', value: 'Whether results came from allocation or selection' },
                ],
                correctAnswer: 'D',
            },
            {
                id: 'elq-q5',
                question: 'Which investment is typically the least liquid?',
                options: [
                    { label: 'A', value: 'Private equity' },
                    { label: 'B', value: 'A large-company stock' },
                    { label: 'C', value: 'A money market fund' },
                    { label: 'D', value: 'A broad index ETF' },
                ],
                correctAnswer: 'A',
            },
            {
                id: 'elq-q6',
                question: 'A stress test shows a 25% loss that would make you panic and sell. This suggests...',
                options: [
                    { label: 'A', value: 'You should buy more to take advantage of the drop' },
                    { label: 'B', value: 'The portfolio may be taking too much risk for you' },
                    { label: 'C', value: 'Stress tests are useless and can be ignored' },
                    { label: 'D', value: 'Markets will never actually fall that far again' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'elq-q7',
                question: 'Which is generally better for after-tax results?',
                options: [
                    { label: 'A', value: 'Trading in and out of positions every week' },
                    { label: 'B', value: 'Ignoring taxes when you make decisions' },
                    { label: 'C', value: 'Holding investments longer than a year' },
                    { label: 'D', value: 'Selling every winning position each month' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'elq-q8',
                question: 'Which investments are often held in tax-advantaged accounts?',
                options: [
                    { label: 'A', value: 'Income-heavy holdings, such as bonds' },
                    { label: 'B', value: 'Only cash held for short-term spending needs' },
                    { label: 'C', value: 'Only one large position in a single company' },
                    { label: 'D', value: 'Only investments that pay no dividends at all' },
                ],
                correctAnswer: 'A',
            },
            {
                id: 'elq-q9',
                question: 'What should you do first when you feel the urge to react to a market drop?',
                options: [
                    { label: 'A', value: 'Sell everything before prices fall any further' },
                    { label: 'B', value: 'Re-read your written investment plan' },
                    { label: 'C', value: 'Borrow money to buy more at lower prices' },
                    { label: 'D', value: 'Check the market prices every few minutes' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'elq-q10',
                question: 'Which is the best description of staying the course?',
                options: [
                    { label: 'A', value: 'Never reviewing your plan once you have written it' },
                    { label: 'B', value: 'Following your plan and reviewing it on a schedule' },
                    { label: 'C', value: 'Changing your whole strategy every single month' },
                    { label: 'D', value: 'Chasing whichever investment won last year' },
                ],
                correctAnswer: 'B',
            },
        ],
    },

    // ══════════════ MASTER LEVEL QUIZ ══════════════
    {
        levelSlug: 'master',
        title: 'Master Level Final Quiz',
        questionCount: 20,
        passThreshold: 80,
        xpReward: 200,
        questions: [
            {
                id: 'mlq-q1',
                question: 'ROE is built from net margin, asset turnover, and an equity multiplier. A firm has 12% net margin, 0.5 turnover, and 3.0 multiplier. What is its ROE?',
                options: [
                    { label: 'A', value: '18%' },
                    { label: 'B', value: '6%' },
                    { label: 'C', value: '36%' },
                    { label: 'D', value: '1.8%' },
                ],
                correctAnswer: 'A',
            },
            {
                id: 'mlq-q2',
                question: 'Operating cash flow is $80 million, capex is $50 million, and net income is $120 million. What is the most important concern?',
                options: [
                    { label: 'A', value: 'Free cash flow is a healthy $200 million' },
                    { label: 'B', value: 'The firm is reported to hold no assets' },
                    { label: 'C', value: 'Capital spending is too small to matter' },
                    { label: 'D', value: 'Profit is far above the cash being generated' },
                ],
                correctAnswer: 'D',
            },
            {
                id: 'mlq-q3',
                question: 'EBIT is $90 million and interest expense is $45 million. What does the coverage ratio tell you?',
                options: [
                    { label: 'A', value: 'Interest is covered a full 45 times over' },
                    { label: 'B', value: 'The firm is reported to have no debt at all' },
                    { label: 'C', value: 'A coverage of 0.5 would be an excellent result' },
                    { label: 'D', value: 'Interest is covered only twice, a thin cushion' },
                ],
                correctAnswer: 'D',
            },
            {
                id: 'mlq-q4',
                question: 'A bond with modified duration 6 sees yields fall 0.5 percentage points. About how much should its price change?',
                options: [
                    { label: 'A', value: 'Fall 3%' },
                    { label: 'B', value: 'Rise 3%' },
                    { label: 'C', value: 'Rise 0.5%' },
                    { label: 'D', value: 'Rise 12%' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'mlq-q5',
                question: 'Why does a bond\'s convexity matter beyond its duration?',
                options: [
                    { label: 'A', value: 'It determines the exact coupon rate of the bond' },
                    { label: 'B', value: 'It removes the risk of any default by the issuer' },
                    { label: 'C', value: 'It helps when yields move a lot either way' },
                    { label: 'D', value: 'It sets the final maturity date for the bond' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'mlq-q6',
                question: 'A BBB corporate bond yields 5.9% and the same-maturity Treasury yields 4.1%. What is the spread?',
                options: [
                    { label: 'A', value: '1.8 basis points' },
                    { label: 'B', value: '18 basis points' },
                    { label: 'C', value: '180 basis points' },
                    { label: 'D', value: '1,000 basis points' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'mlq-q7',
                question: 'Which yield curve shape has historically been associated with later recessions?',
                options: [
                    { label: 'A', value: 'A steep curve' },
                    { label: 'B', value: 'A normal curve' },
                    { label: 'C', value: 'A curve with no maturities' },
                    { label: 'D', value: 'An inverted curve' },
                ],
                correctAnswer: 'D',
            },
            {
                id: 'mlq-q8',
                question: 'You buy a $40 strike call for $2. At expiry the stock is $47. What is your profit per share?',
                options: [
                    { label: 'A', value: '$7' },
                    { label: 'B', value: '$2' },
                    { label: 'C', value: '$5' },
                    { label: 'D', value: '$9' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'mlq-q9',
                question: 'An investor owns stock and buys a put while selling a call. What is this strategy called?',
                options: [
                    { label: 'A', value: 'A covered straddle' },
                    { label: 'B', value: 'A collar' },
                    { label: 'C', value: 'A naked call' },
                    { label: 'D', value: 'A bull spread' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'mlq-q10',
                question: 'Why do option buyers usually dislike theta?',
                options: [
                    { label: 'A', value: 'It raises the strike price as the days pass' },
                    { label: 'B', value: 'It pushes implied volatility higher each day' },
                    { label: 'C', value: 'Time decay erodes the option\'s value daily' },
                    { label: 'D', value: 'It forces the owner to exercise the option early' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'mlq-q11',
                question: 'A portfolio manager\'s alpha is positive. What does that mean?',
                options: [
                    { label: 'A', value: 'Returns beat what the risk-adjusted model predicted' },
                    { label: 'B', value: 'Returns were simply above zero for the whole year' },
                    { label: 'C', value: 'Beta was found to be exactly equal to zero' },
                    { label: 'D', value: 'Fees were found to be exactly equal to zero' },
                ],
                correctAnswer: 'A',
            },
            {
                id: 'mlq-q12',
                question: 'Risk-free rate 2%, beta 1.5, market return 8%. What is the CAPM expected return?',
                options: [
                    { label: 'A', value: '12%' },
                    { label: 'B', value: '11%' },
                    { label: 'C', value: '9%' },
                    { label: 'D', value: '8%' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'mlq-q13',
                question: 'Why can a factor premium disappear over time?',
                options: [
                    { label: 'A', value: 'Regulators have banned all factor strategies' },
                    { label: 'B', value: 'Markets stop publishing any price data' },
                    { label: 'C', value: 'Crowding or no lasting reason can erode it' },
                    { label: 'D', value: 'Betas always turn negative over time' },
                ],
                correctAnswer: 'C',
            },
            {
                id: 'mlq-q14',
                question: 'A foreign asset returns 12% locally while its currency falls 5%. What is the approximate dollar return?',
                options: [
                    { label: 'A', value: '7%' },
                    { label: 'B', value: '12%' },
                    { label: 'C', value: '17%' },
                    { label: 'D', value: '6.4%' },
                ],
                correctAnswer: 'D',
            },
            {
                id: 'mlq-q15',
                question: 'Which is a key risk of emerging market investing that is less common in developed markets?',
                options: [
                    { label: 'A', value: 'There is no exposure to any currency moves' },
                    { label: 'B', value: 'Dividends are always guaranteed by governments' },
                    { label: 'C', value: 'Volatility is always lower than in the home market' },
                    { label: 'D', value: 'Weaker investor protections and policy shifts' },
                ],
                correctAnswer: 'D',
            },
            {
                id: 'mlq-q16',
                question: 'What is the main drawback of buying commodity futures in contango?',
                options: [
                    { label: 'A', value: 'Rolling into pricier contracts creates negative roll yield' },
                    { label: 'B', value: 'Futures prices always fall straight down to zero' },
                    { label: 'C', value: 'Commodities pay out very large annual dividends' },
                    { label: 'D', value: 'Futures contracts never actually reach expiration' },
                ],
                correctAnswer: 'A',
            },
            {
                id: 'mlq-q17',
                question: 'Which feature of private equity makes the J-curve appear?',
                options: [
                    { label: 'A', value: 'Investors enjoy full daily liquidity on all shares' },
                    { label: 'B', value: 'Fees and unmatured deals weigh on early returns' },
                    { label: 'C', value: 'There are no management fees charged at all' },
                    { label: 'D', value: 'Quarterly payouts are always required by law' },
                ],
                correctAnswer: 'B',
            },
            {
                id: 'mlq-q18',
                question: 'A 99% one-day VaR is $2 million. What is the correct reading?',
                options: [
                    { label: 'A', value: 'A 1% chance of losing more than $2 million in a day' },
                    { label: 'B', value: 'Losses can never be larger than $2 million' },
                    { label: 'C', value: 'There is a 99% chance of losing on the day' },
                    { label: 'D', value: 'Expected shortfall is exactly equal to $2 million' },
                ],
                correctAnswer: 'A',
            },
            {
                id: 'mlq-q19',
                question: 'An active return of 1.5% with a tracking error of 3% gives what information ratio?',
                options: [
                    { label: 'A', value: '0.5' },
                    { label: 'B', value: '2.0' },
                    { label: 'C', value: '4.5' },
                    { label: 'D', value: '0.045' },
                ],
                correctAnswer: 'A',
            },
            {
                id: 'mlq-q20',
                question: 'Which responsibility defines a fiduciary?',
                options: [
                    { label: 'A', value: 'Maximizing the adviser\'s own commission income' },
                    { label: 'B', value: 'Acting in the client\'s best interest, managing conflicts' },
                    { label: 'C', value: 'Guaranteeing the client a fixed annual return' },
                    { label: 'D', value: 'Avoiding any disclosure of conflicts of interest' },
                ],
                correctAnswer: 'B',
            },
        ],
    },
];

// ============================================
// DAILY CHALLENGE QUESTION BANK
// 40 questions per level — used by the Daily Challenge
// Upserted on questionKey so re-running the seed is safe
// ============================================
const dailyChallengeQuestionsData = [
    {
        questionKey: "beginner-001",
        levelSlug: "beginner",
        question: "What does owning a share of a company's stock represent?",
        options: [
            { label: "A", value: "A loan you have made to the company" },
            { label: "B", value: "A guaranteed fixed payment each year" },
            { label: "C", value: "A promise the company will never lose money" },
            { label: "D", value: "A small piece of ownership in the company" },
        ],
        correctAnswer: "D",
        explanation: "A share is an ownership stake. Shareholders participate in the company's success or failure, with no guaranteed payments, unlike lenders.",
    },
    {
        questionKey: "beginner-002",
        levelSlug: "beginner",
        question: "What is a bond?",
        options: [
            { label: "A", value: "A share of ownership in a company" },
            { label: "B", value: "A loan you make to a government or company" },
            { label: "C", value: "A type of savings account insured by banks" },
            { label: "D", value: "A contract to buy a stock at a set price" },
        ],
        correctAnswer: "B",
        explanation: "When you buy a bond you lend money to the issuer, who agrees to pay interest and return the principal at maturity.",
    },
    {
        questionKey: "beginner-003",
        levelSlug: "beginner",
        question: "What is a 'bear market'?",
        options: [
            { label: "A", value: "A short pause in trading that happens during the middle of a day" },
            { label: "B", value: "A market in which only companies with animal names are traded" },
            { label: "C", value: "A prolonged period of falling prices, often 20% or more" },
            { label: "D", value: "A period of rapidly rising prices" },
        ],
        correctAnswer: "C",
        explanation: "A bear market is commonly defined as a decline of 20% or more from recent highs, usually accompanied by pessimism.",
    },
    {
        questionKey: "beginner-004",
        levelSlug: "beginner",
        question: "What is a 'bull market'?",
        options: [
            { label: "A", value: "A sustained period of rising prices and optimism" },
            { label: "B", value: "A market that is closed for a public holiday or weekend period" },
            { label: "C", value: "A sharp one-day drop in prices" },
            { label: "D", value: "A market for trading only commodities" },
        ],
        correctAnswer: "A",
        explanation: "A bull market is a sustained rise in prices, typically with investor confidence and growing economic activity.",
    },
    {
        questionKey: "beginner-005",
        levelSlug: "beginner",
        question: "What is diversification?",
        options: [
            { label: "A", value: "Putting all your money into your best-performing stock" },
            { label: "B", value: "Selling every investment when prices fall" },
            { label: "C", value: "Investing only in companies from your own country" },
            { label: "D", value: "Spreading investments across different assets to reduce risk" },
        ],
        correctAnswer: "D",
        explanation: "Diversification reduces the impact any single investment can have on your portfolio, because different assets rarely move together perfectly.",
    },
    {
        questionKey: "beginner-006",
        levelSlug: "beginner",
        question: "What is an emergency fund for?",
        options: [
            { label: "A", value: "Buying stocks when the market is down" },
            { label: "B", value: "Buying stocks whenever the market falls to take advantage of a dip" },
            { label: "C", value: "Covering unexpected expenses like job loss or repairs" },
            { label: "D", value: "Earning the highest possible investment return" },
        ],
        correctAnswer: "C",
        explanation: "An emergency fund is easily accessible cash that keeps you from selling investments or taking on debt when something unexpected happens.",
    },
    {
        questionKey: "beginner-007",
        levelSlug: "beginner",
        question: "Why does inflation matter to savers?",
        options: [
            { label: "A", value: "It increases the interest rate on every account" },
            { label: "B", value: "It reduces what your money can buy over time" },
            { label: "C", value: "It guarantees that prices stay the same" },
            { label: "D", value: "It only affects people who invest in stocks" },
        ],
        correctAnswer: "B",
        explanation: "Inflation is the general rise in prices. If your savings earn less than inflation, your purchasing power shrinks.",
    },
    {
        questionKey: "beginner-008",
        levelSlug: "beginner",
        question: "What is interest?",
        options: [
            { label: "A", value: "The cost of borrowing money, or the reward for lending it" },
            { label: "B", value: "A fee that is paid only when you sell an investment at a profit" },
            { label: "C", value: "The total value of your investment portfolio" },
            { label: "D", value: "A tax charged on every bank deposit" },
        ],
        correctAnswer: "A",
        explanation: "Interest is paid by borrowers to lenders. Savers earn it on deposits; borrowers pay it on loans.",
    },
    {
        questionKey: "beginner-009",
        levelSlug: "beginner",
        question: "What does 'compound interest' mean?",
        options: [
            { label: "A", value: "Earning interest only on your original deposit" },
            { label: "B", value: "Earning interest on both your original money and past interest" },
            { label: "C", value: "Paying a fixed fee every year on savings" },
            { label: "D", value: "Interest that is taxed twice" },
        ],
        correctAnswer: "B",
        explanation: "Compounding means interest is added to your balance and then earns interest itself, so growth accelerates over time.",
    },
    {
        questionKey: "beginner-010",
        levelSlug: "beginner",
        question: "What is a stock market index such as the S&P 500?",
        options: [
            { label: "A", value: "A single company listed on the stock exchange" },
            { label: "B", value: "A government agency that regulates trading" },
            { label: "C", value: "A government agency that regulates how stocks are traded daily" },
            { label: "D", value: "A measure that tracks the performance of a group of stocks" },
        ],
        correctAnswer: "D",
        explanation: "An index summarizes how a basket of stocks is performing, giving a quick view of the overall market.",
    },
    {
        questionKey: "beginner-011",
        levelSlug: "beginner",
        question: "What is an ETF?",
        options: [
            { label: "A", value: "A fund that holds many assets and trades like a single stock" },
            { label: "B", value: "A bank account that pays a fixed interest rate on every deposit" },
            { label: "C", value: "A loan from a broker to buy stocks" },
            { label: "D", value: "A type of government bond only" },
        ],
        correctAnswer: "A",
        explanation: "An exchange-traded fund bundles many investments into one, and can be bought and sold on an exchange throughout the day.",
    },
    {
        questionKey: "beginner-012",
        levelSlug: "beginner",
        question: "Which is generally true about risk and return?",
        options: [
            { label: "A", value: "Higher risk always leads to higher returns" },
            { label: "B", value: "Higher potential returns usually come with higher risk" },
            { label: "C", value: "Low-risk investments usually have the highest returns" },
            { label: "D", value: "Risk and return are not related at all" },
        ],
        correctAnswer: "B",
        explanation: "Investors expect extra reward for taking extra risk, but higher risk does not guarantee higher returns.",
    },
    {
        questionKey: "beginner-013",
        levelSlug: "beginner",
        question: "What is a dividend?",
        options: [
            { label: "A", value: "A fee you pay to your broker each time you buy a stock" },
            { label: "B", value: "A share of company profits paid to shareholders" },
            { label: "C", value: "The price at which a stock first trades" },
            { label: "D", value: "A penalty for selling a stock early" },
        ],
        correctAnswer: "B",
        explanation: "Some companies distribute part of their profits to shareholders as dividends, usually in cash, on a regular schedule.",
    },
    {
        questionKey: "beginner-014",
        levelSlug: "beginner",
        question: "What does a stock 'ticker symbol' do?",
        options: [
            { label: "A", value: "Shows how much profit a company made last year" },
            { label: "B", value: "Shows how much profit a company made during its last year" },
            { label: "C", value: "Guarantees the stock's price will rise" },
            { label: "D", value: "Identifies a company's stock with a short code" },
        ],
        correctAnswer: "D",
        explanation: "A ticker is a short abbreviation, like AAPL, used to identify a publicly traded stock on an exchange.",
    },
    {
        questionKey: "beginner-015",
        levelSlug: "beginner",
        question: "What is a 'portfolio'?",
        options: [
            { label: "A", value: "The collection of all your investments" },
            { label: "B", value: "A document that proves you own a house" },
            { label: "C", value: "A single stock you plan to buy" },
            { label: "D", value: "A bank's list of its customers" },
        ],
        correctAnswer: "A",
        explanation: "Your portfolio is everything you hold as investments, such as stocks, bonds, funds and cash.",
    },
    {
        questionKey: "beginner-016",
        levelSlug: "beginner",
        question: "What is a budget?",
        options: [
            { label: "A", value: "A record of the stocks and funds that you own at a broker" },
            { label: "B", value: "A plan for how you will spend and save your income" },
            { label: "C", value: "A loan used to pay for large purchases" },
            { label: "D", value: "A government tax form" },
        ],
        correctAnswer: "B",
        explanation: "A budget helps you track income and expenses so you can spend intentionally and set money aside for goals.",
    },
    {
        questionKey: "beginner-017",
        levelSlug: "beginner",
        question: "Why is it wise to start investing early?",
        options: [
            { label: "A", value: "Markets always rise in the first few years" },
            { label: "B", value: "Compounding has more time to grow your money" },
            { label: "C", value: "Early investors pay no taxes" },
            { label: "D", value: "You can never lose money when you start young" },
        ],
        correctAnswer: "B",
        explanation: "Time is the biggest ingredient in compounding. Early contributions have decades to earn returns on returns.",
    },
    {
        questionKey: "beginner-018",
        levelSlug: "beginner",
        question: "What is liquidity?",
        options: [
            { label: "A", value: "How much interest an account pays" },
            { label: "B", value: "How much interest an account pays you over a full year" },
            { label: "C", value: "The size of a company's profits" },
            { label: "D", value: "How quickly an asset can be turned into cash" },
        ],
        correctAnswer: "D",
        explanation: "Cash is highly liquid; a house is not, because selling it takes time and costs money.",
    },
    {
        questionKey: "beginner-019",
        levelSlug: "beginner",
        question: "What happens to bond prices when interest rates rise?",
        options: [
            { label: "A", value: "They generally rise" },
            { label: "B", value: "They stay exactly the same" },
            { label: "C", value: "They are set to zero" },
            { label: "D", value: "They generally fall" },
        ],
        correctAnswer: "D",
        explanation: "Existing bonds pay lower rates than new ones, so their market prices drop to stay competitive.",
    },
    {
        questionKey: "beginner-020",
        levelSlug: "beginner",
        question: "What is a brokerage account?",
        options: [
            { label: "A", value: "An account that only holds your salary" },
            { label: "B", value: "A loan to cover day-to-day expenses" },
            { label: "C", value: "An account used to buy and sell investments" },
            { label: "D", value: "A government pension fund" },
        ],
        correctAnswer: "C",
        explanation: "A brokerage account lets you trade stocks, bonds, ETFs and other investments through a broker.",
    },
    {
        questionKey: "beginner-021",
        levelSlug: "beginner",
        question: "What is a credit score used for?",
        options: [
            { label: "A", value: "It measures how much money you currently have invested in stocks" },
            { label: "B", value: "Lenders use it to judge how reliably you repay debt" },
            { label: "C", value: "It sets the price of stocks you buy" },
            { label: "D", value: "It shows your monthly income to employers only" },
        ],
        correctAnswer: "B",
        explanation: "A credit score summarizes your borrowing history and affects loan approvals and the interest rates you are offered.",
    },
    {
        questionKey: "beginner-022",
        levelSlug: "beginner",
        question: "Which of these is an example of an asset?",
        options: [
            { label: "A", value: "A credit card balance" },
            { label: "B", value: "A car loan you owe" },
            { label: "C", value: "A monthly utility bill" },
            { label: "D", value: "A stock you own" },
        ],
        correctAnswer: "D",
        explanation: "Assets are things you own that have value. Debts and bills are liabilities.",
    },
    {
        questionKey: "beginner-023",
        levelSlug: "beginner",
        question: "Which of these is a liability?",
        options: [
            { label: "A", value: "Shares in a fund" },
            { label: "B", value: "Cash in a savings account" },
            { label: "C", value: "A mortgage you owe" },
            { label: "D", value: "A bond you hold" },
        ],
        correctAnswer: "C",
        explanation: "A liability is something you owe. A mortgage is money owed to a lender.",
    },
    {
        questionKey: "beginner-024",
        levelSlug: "beginner",
        question: "What does 'market capitalization' measure?",
        options: [
            { label: "A", value: "The profit a company made during its most recent full year" },
            { label: "B", value: "The number of employees at a company" },
            { label: "C", value: "The total market value of a company's shares" },
            { label: "D", value: "The amount of debt a company has" },
        ],
        correctAnswer: "C",
        explanation: "Market cap equals share price multiplied by the number of shares outstanding.",
    },
    {
        questionKey: "beginner-025",
        levelSlug: "beginner",
        question: "What is a 'blue-chip' stock?",
        options: [
            { label: "A", value: "A large, well-established, financially sound company" },
            { label: "B", value: "A newly listed company with no history" },
            { label: "C", value: "A stock that pays no dividends ever" },
            { label: "D", value: "A stock traded only in the evening" },
        ],
        correctAnswer: "A",
        explanation: "Blue-chip companies are large and reputable with long records of stable operations and earnings.",
    },
    {
        questionKey: "beginner-026",
        levelSlug: "beginner",
        question: "What does it mean to 'buy and hold'?",
        options: [
            { label: "A", value: "Buying and selling within the same day" },
            { label: "B", value: "Holding only cash and never investing in anything at all" },
            { label: "C", value: "Buying investments and keeping them for the long term" },
            { label: "D", value: "Buying only when prices have fallen 50%" },
        ],
        correctAnswer: "C",
        explanation: "Buy and hold is a long-term strategy that avoids frequent trading and tries to ride out short-term swings.",
    },
    {
        questionKey: "beginner-027",
        levelSlug: "beginner",
        question: "What is volatility?",
        options: [
            { label: "A", value: "The total profit an investment has made since you bought it" },
            { label: "B", value: "How much and how quickly a price moves up and down" },
            { label: "C", value: "The fee charged by a broker" },
            { label: "D", value: "The length of time an investment is held" },
        ],
        correctAnswer: "B",
        explanation: "High volatility means large, rapid price swings, which usually means more risk and uncertainty.",
    },
    {
        questionKey: "beginner-028",
        levelSlug: "beginner",
        question: "Which option usually carries the least risk but earns only modest returns?",
        options: [
            { label: "A", value: "A single small-company stock" },
            { label: "B", value: "A cryptocurrency" },
            { label: "C", value: "A leveraged fund" },
            { label: "D", value: "A savings account" },
        ],
        correctAnswer: "D",
        explanation: "Savings accounts are low risk and often insured, but they typically earn modest interest.",
    },
    {
        questionKey: "beginner-029",
        levelSlug: "beginner",
        question: "What is the expense ratio of a fund?",
        options: [
            { label: "A", value: "It is the fund's expected annual return" },
            { label: "B", value: "It is the minimum amount needed to invest" },
            { label: "C", value: "It is the tax paid on dividends" },
            { label: "D", value: "It is the yearly fee charged to manage the fund" },
        ],
        correctAnswer: "D",
        explanation: "The expense ratio is expressed as a percent of assets per year. Lower fees mean more of your return stays with you.",
    },
    {
        questionKey: "beginner-030",
        levelSlug: "beginner",
        question: "What does 'dollar-cost averaging' mean?",
        options: [
            { label: "A", value: "Investing a fixed amount at regular intervals" },
            { label: "B", value: "Investing everything at the market's lowest price" },
            { label: "C", value: "Converting all your money into dollars" },
            { label: "D", value: "Selling a little each month to avoid losses" },
        ],
        correctAnswer: "A",
        explanation: "Regular fixed investments buy more shares when prices are low and fewer when high, smoothing your average cost.",
    },
    {
        questionKey: "beginner-031",
        levelSlug: "beginner",
        question: "Which statement about past performance is most accurate?",
        options: [
            { label: "A", value: "It always repeats itself" },
            { label: "B", value: "It is the best predictor of next year's return" },
            { label: "C", value: "It matters only for bonds" },
            { label: "D", value: "It does not guarantee future results" },
        ],
        correctAnswer: "D",
        explanation: "Markets change, so a strong past record does not ensure similar results in the future.",
    },
    {
        questionKey: "beginner-032",
        levelSlug: "beginner",
        question: "What is a stock exchange?",
        options: [
            { label: "A", value: "A bank that lends money to companies that want to grow" },
            { label: "B", value: "A government office that sets stock prices" },
            { label: "C", value: "A marketplace where shares are bought and sold" },
            { label: "D", value: "A company that creates new currencies" },
        ],
        correctAnswer: "C",
        explanation: "Exchanges like the NYSE and Nasdaq connect buyers and sellers of shares in an organized, regulated market.",
    },
    {
        questionKey: "beginner-033",
        levelSlug: "beginner",
        question: "What is an IPO?",
        options: [
            { label: "A", value: "A company's first sale of shares to the public" },
            { label: "B", value: "A tax that is paid on the profits you make from investing" },
            { label: "C", value: "A fund that holds only bonds" },
            { label: "D", value: "A rule limiting how much you can invest" },
        ],
        correctAnswer: "A",
        explanation: "An initial public offering is when a private company lists its shares on an exchange for the first time.",
    },
    {
        questionKey: "beginner-034",
        levelSlug: "beginner",
        question: "What is a 'capital gain'?",
        options: [
            { label: "A", value: "The interest on a savings account" },
            { label: "B", value: "The fee you pay to a broker" },
            { label: "C", value: "The profit from selling an asset for more than you paid" },
            { label: "D", value: "The money a company borrows" },
        ],
        correctAnswer: "C",
        explanation: "A capital gain is the difference between the sale price and your purchase price when the sale price is higher.",
    },
    {
        questionKey: "beginner-035",
        levelSlug: "beginner",
        question: "Why should you avoid investing money you will need within a few months?",
        options: [
            { label: "A", value: "Prices could be down just when you need the cash" },
            { label: "B", value: "Short-term investments are illegal for most ordinary investors" },
            { label: "C", value: "Banks do not allow withdrawals" },
            { label: "D", value: "You must pay a tax every month" },
        ],
        correctAnswer: "A",
        explanation: "Markets can fall in the short term. Money needed soon is safer in cash-like holdings than in volatile investments.",
    },
    {
        questionKey: "beginner-036",
        levelSlug: "beginner",
        question: "What is a mutual fund?",
        options: [
            { label: "A", value: "A private loan between two friends with a promise to repay it" },
            { label: "B", value: "A savings plan with a guaranteed return" },
            { label: "C", value: "A pool of money from many investors, managed together" },
            { label: "D", value: "A stock held by exactly one investor" },
        ],
        correctAnswer: "C",
        explanation: "Mutual funds collect money from many people and invest it in a diversified set of securities run by a manager.",
    },
    {
        questionKey: "beginner-037",
        levelSlug: "beginner",
        question: "What is a 'recession'?",
        options: [
            { label: "A", value: "A significant decline in economic activity lasting months" },
            { label: "B", value: "A one-day fall in the stock market" },
            { label: "C", value: "A rise in the price of gold" },
            { label: "D", value: "A period when interest rates are zero" },
        ],
        correctAnswer: "A",
        explanation: "Recessions involve falling output, employment and spending across the economy, not just a single day of losses.",
    },
    {
        questionKey: "beginner-038",
        levelSlug: "beginner",
        question: "What does 'net worth' mean?",
        options: [
            { label: "A", value: "Your total yearly income" },
            { label: "B", value: "The amount you have invested in stocks" },
            { label: "C", value: "What you own minus what you owe" },
            { label: "D", value: "Your monthly spending" },
        ],
        correctAnswer: "C",
        explanation: "Net worth equals assets minus liabilities. It is a snapshot of your overall financial position.",
    },
    {
        questionKey: "beginner-039",
        levelSlug: "beginner",
        question: "What is the safest way to approach investing as a beginner?",
        options: [
            { label: "A", value: "Start small, diversify, and invest for the long term" },
            { label: "B", value: "Put all your money in one popular stock that everyone likes" },
            { label: "C", value: "Follow tips from strangers online" },
            { label: "D", value: "Borrow money to invest as much as possible" },
        ],
        correctAnswer: "A",
        explanation: "Starting with small, diversified, long-term investments limits mistakes while you learn.",
    },
    {
        questionKey: "beginner-040",
        levelSlug: "beginner",
        question: "What is the 'rule of paying yourself first'?",
        options: [
            { label: "A", value: "Paying all your bills late so you can spend more" },
            { label: "B", value: "Setting aside savings before spending on other things" },
            { label: "C", value: "Paying all your bills late so that you can spend more freely" },
            { label: "D", value: "Selling investments to cover spending" },
        ],
        correctAnswer: "B",
        explanation: "Moving money to savings and investing at the start of the month makes saving automatic rather than leftover.",
    },
    {
        questionKey: "intermediate-001",
        levelSlug: "intermediate",
        question: "What does the price-to-earnings (P/E) ratio compare?",
        options: [
            { label: "A", value: "A company's debt to its total assets" },
            { label: "B", value: "A company's share price to its earnings per share" },
            { label: "C", value: "A company's revenue to its number of employees" },
            { label: "D", value: "A company's dividend to its share price" },
        ],
        correctAnswer: "B",
        explanation: "P/E divides the share price by earnings per share, showing how much investors pay for each dollar of profit.",
    },
    {
        questionKey: "intermediate-002",
        levelSlug: "intermediate",
        question: "Which type of fund aims to match the performance of a market index?",
        options: [
            { label: "A", value: "An actively managed fund" },
            { label: "B", value: "A money market account" },
            { label: "C", value: "An index fund" },
            { label: "D", value: "A hedge fund" },
        ],
        correctAnswer: "C",
        explanation: "Index funds hold the securities in an index and aim to match its return at low cost, rather than beat it.",
    },
    {
        questionKey: "intermediate-003",
        levelSlug: "intermediate",
        question: "What is asset allocation?",
        options: [
            { label: "A", value: "Choosing which single stock or fund will rise the most in any given year" },
            { label: "B", value: "How your portfolio is divided among stocks, bonds, cash and other assets" },
            { label: "C", value: "The timing of buying and selling each month" },
            { label: "D", value: "The fee a broker charges on each trade" },
        ],
        correctAnswer: "B",
        explanation: "Allocation is the mix of asset classes you hold. It is a major driver of a portfolio's risk and long-term returns.",
    },
    {
        questionKey: "intermediate-004",
        levelSlug: "intermediate",
        question: "What does 'rebalancing' a portfolio mean?",
        options: [
            { label: "A", value: "Selling everything and starting over" },
            { label: "B", value: "Moving all of your money into whichever holding performed best recently" },
            { label: "C", value: "Paying off all debts before investing" },
            { label: "D", value: "Adjusting holdings back to your target allocation" },
        ],
        correctAnswer: "D",
        explanation: "Over time, winners grow and weights drift. Rebalancing restores the planned risk level by trimming and adding.",
    },
    {
        questionKey: "intermediate-005",
        levelSlug: "intermediate",
        question: "What is the main benefit of a Roth-style retirement account?",
        options: [
            { label: "A", value: "Contributions are never limited" },
            { label: "B", value: "It guarantees investment returns" },
            { label: "C", value: "Withdrawals are allowed at any time without rules" },
            { label: "D", value: "Qualified withdrawals in retirement can be tax-free" },
        ],
        correctAnswer: "D",
        explanation: "Roth-type accounts use after-tax contributions, so qualified growth and withdrawals are generally not taxed later.",
    },
    {
        questionKey: "intermediate-006",
        levelSlug: "intermediate",
        question: "What does 'yield' on a bond or stock describe?",
        options: [
            { label: "A", value: "The total number of shares outstanding" },
            { label: "B", value: "The income earned relative to the price paid" },
            { label: "C", value: "The total number of shares a company has outstanding at the year end" },
            { label: "D", value: "The fee charged by the fund manager" },
        ],
        correctAnswer: "B",
        explanation: "Yield expresses annual income, like interest or dividends, as a percentage of the investment's price.",
    },
    {
        questionKey: "intermediate-007",
        levelSlug: "intermediate",
        question: "What is the difference between a stock's price and its value?",
        options: [
            { label: "A", value: "Price is what the market pays; value is an estimate of worth" },
            { label: "B", value: "They are the same number, since the market always sets price at exact worth" },
            { label: "C", value: "Value is set by the government" },
            { label: "D", value: "Price is the company's yearly profit" },
        ],
        correctAnswer: "A",
        explanation: "Market prices can drift above or below what a business is actually worth, which is the basis of value investing.",
    },
    {
        questionKey: "intermediate-008",
        levelSlug: "intermediate",
        question: "What is 'beta' in investing?",
        options: [
            { label: "A", value: "The total dividends a stock has paid" },
            { label: "B", value: "A company's profit margin" },
            { label: "C", value: "A measure of how much a stock moves relative to the market" },
            { label: "D", value: "The time until a bond matures" },
        ],
        correctAnswer: "C",
        explanation: "A beta above 1 means a stock tends to swing more than the market; below 1 means it swings less.",
    },
    {
        questionKey: "intermediate-009",
        levelSlug: "intermediate",
        question: "Why do investors look at a company's debt-to-equity ratio?",
        options: [
            { label: "A", value: "It shows how many of the company's shares change hands on an average day" },
            { label: "B", value: "It predicts next quarter's stock price exactly" },
            { label: "C", value: "It measures employee satisfaction" },
            { label: "D", value: "It shows how much the company relies on borrowing" },
        ],
        correctAnswer: "D",
        explanation: "A high debt-to-equity ratio means more leverage, which can magnify both gains and losses and raise financial risk.",
    },
    {
        questionKey: "intermediate-010",
        levelSlug: "intermediate",
        question: "What is a limit order?",
        options: [
            { label: "A", value: "An order to buy or sell at a specific price or better" },
            { label: "B", value: "An order that executes at the next available price regardless of the level" },
            { label: "C", value: "An order that cancels all your other trades" },
            { label: "D", value: "A rule limiting the number of stocks you can own" },
        ],
        correctAnswer: "A",
        explanation: "A limit order protects you from paying more or receiving less than your chosen price, though it may not fill.",
    },
    {
        questionKey: "intermediate-011",
        levelSlug: "intermediate",
        question: "What is a market order?",
        options: [
            { label: "A", value: "An order that waits for a specific price" },
            { label: "B", value: "An order that can only be placed before the market opens" },
            { label: "C", value: "An order to buy or sell immediately at the best available price" },
            { label: "D", value: "An order that guarantees the lowest possible price" },
        ],
        correctAnswer: "C",
        explanation: "Market orders prioritize speed of execution over price certainty.",
    },
    {
        questionKey: "intermediate-012",
        levelSlug: "intermediate",
        question: "What is a stop-loss order designed to do?",
        options: [
            { label: "A", value: "Buy more shares automatically whenever the price moves higher than before" },
            { label: "B", value: "Sell a position automatically if it falls to a set price" },
            { label: "C", value: "Stop the company from paying dividends" },
            { label: "D", value: "Guarantee that you never lose money" },
        ],
        correctAnswer: "B",
        explanation: "A stop-loss triggers a sale at a chosen price to limit losses, though the actual sale price can be worse in fast markets.",
    },
    {
        questionKey: "intermediate-013",
        levelSlug: "intermediate",
        question: "What does the Federal Reserve's interest rate decision primarily influence?",
        options: [
            { label: "A", value: "The number of shares a company can issue" },
            { label: "B", value: "The dividend each company pays" },
            { label: "C", value: "The price of every individual stock directly" },
            { label: "D", value: "Borrowing costs across the economy" },
        ],
        correctAnswer: "D",
        explanation: "Policy rates flow through to mortgages, loans and savings rates, affecting spending, investment and asset prices.",
    },
    {
        questionKey: "intermediate-014",
        levelSlug: "intermediate",
        question: "Which is a feature of a bond's 'maturity date'?",
        options: [
            { label: "A", value: "The date when the issuer repays the principal" },
            { label: "B", value: "The date on which the central bank announces its next interest rate decision" },
            { label: "C", value: "The day the bond is first created" },
            { label: "D", value: "The date dividends are paid" },
        ],
        correctAnswer: "A",
        explanation: "At maturity the bondholder receives the face value back, assuming the issuer does not default.",
    },
    {
        questionKey: "intermediate-015",
        levelSlug: "intermediate",
        question: "What does 'credit risk' mean for a bond investor?",
        options: [
            { label: "A", value: "The risk the issuer will fail to pay interest or principal" },
            { label: "B", value: "The risk that stocks will fall" },
            { label: "C", value: "The risk of paying too much tax" },
            { label: "D", value: "The risk that inflation turns negative" },
        ],
        correctAnswer: "A",
        explanation: "Credit risk is default risk. Higher-risk issuers usually offer higher yields to compensate.",
    },
    {
        questionKey: "intermediate-016",
        levelSlug: "intermediate",
        question: "What is the effect of inflation on fixed-rate bonds?",
        options: [
            { label: "A", value: "It increases every coupon payment automatically" },
            { label: "B", value: "It has no effect on bond investors" },
            { label: "C", value: "It erodes the real value of future payments" },
            { label: "D", value: "It cancels the bond's principal" },
        ],
        correctAnswer: "C",
        explanation: "Fixed payments buy less when prices rise, so unexpected inflation hurts the real return of bonds.",
    },
    {
        questionKey: "intermediate-017",
        levelSlug: "intermediate",
        question: "What is a 'sector' in the stock market?",
        options: [
            { label: "A", value: "A group of companies in a similar line of business" },
            { label: "B", value: "A geographic region in which a stock exchange is physically located today" },
            { label: "C", value: "A list of the largest dividends" },
            { label: "D", value: "A type of retirement account" },
        ],
        correctAnswer: "A",
        explanation: "Sectors like technology, healthcare and energy group companies by business type and tend to move for similar reasons.",
    },
    {
        questionKey: "intermediate-018",
        levelSlug: "intermediate",
        question: "Why might an investor choose a dividend-paying stock?",
        options: [
            { label: "A", value: "Because dividends are guaranteed forever" },
            { label: "B", value: "To avoid all market risk" },
            { label: "C", value: "Because they never fall in price" },
            { label: "D", value: "To receive regular income from holdings" },
        ],
        correctAnswer: "D",
        explanation: "Dividends provide cash income, but companies can cut them and the stock price can still fall.",
    },
    {
        questionKey: "intermediate-019",
        levelSlug: "intermediate",
        question: "What does 'earnings per share' (EPS) tell you?",
        options: [
            { label: "A", value: "The share price at the start of the year" },
            { label: "B", value: "The portion of company profit attributed to each share" },
            { label: "C", value: "The total shares a company has issued" },
            { label: "D", value: "The total number of shares a company has issued to all of its investors" },
        ],
        correctAnswer: "B",
        explanation: "EPS equals net income divided by shares outstanding and is a core measure of profitability on a per-share basis.",
    },
    {
        questionKey: "intermediate-020",
        levelSlug: "intermediate",
        question: "What is the primary goal of tax-advantaged retirement accounts?",
        options: [
            { label: "A", value: "To guarantee a higher return than markets" },
            { label: "B", value: "To remove all investment risk" },
            { label: "C", value: "To allow unlimited tax-free spending now" },
            { label: "D", value: "To help savings grow with tax benefits over time" },
        ],
        correctAnswer: "D",
        explanation: "Tax deferral or tax-free growth lets more of your money compound, but the accounts follow contribution and withdrawal rules.",
    },
    {
        questionKey: "intermediate-021",
        levelSlug: "intermediate",
        question: "What is the typical risk of holding a single stock rather than a diversified fund?",
        options: [
            { label: "A", value: "Guaranteed losses whenever the overall market is rising during the same year" },
            { label: "B", value: "You cannot sell the stock when you want" },
            { label: "C", value: "Dividends are not allowed" },
            { label: "D", value: "Company-specific problems can cause large losses" },
        ],
        correctAnswer: "D",
        explanation: "Individual-company risk can be reduced by diversification; a single stock has no cushion if the business struggles.",
    },
    {
        questionKey: "intermediate-022",
        levelSlug: "intermediate",
        question: "What is 'liquidity risk'?",
        options: [
            { label: "A", value: "The risk that interest rates fall and reduce the return on a savings account" },
            { label: "B", value: "The risk of a company changing its name" },
            { label: "C", value: "The risk you cannot sell quickly without a significant price drop" },
            { label: "D", value: "The risk of paying too little tax" },
        ],
        correctAnswer: "C",
        explanation: "Thinly traded assets can be hard to sell at a fair price when you need the cash.",
    },
    {
        questionKey: "intermediate-023",
        levelSlug: "intermediate",
        question: "What does 'time horizon' mean in investing?",
        options: [
            { label: "A", value: "The hour the market closes" },
            { label: "B", value: "The maturity of a government bond only" },
            { label: "C", value: "How long you plan to invest before needing the money" },
            { label: "D", value: "The delay before a trade settles" },
        ],
        correctAnswer: "C",
        explanation: "A longer horizon generally allows for more risk because there is time to recover from downturns.",
    },
    {
        questionKey: "intermediate-024",
        levelSlug: "intermediate",
        question: "What are 'fundamentals' in stock analysis?",
        options: [
            { label: "A", value: "Chart patterns and price trends that appear on a stock's daily trading history" },
            { label: "B", value: "Financial and business facts such as earnings, revenue and debt" },
            { label: "C", value: "Opinions posted on social media" },
            { label: "D", value: "The day of the week a stock trades best" },
        ],
        correctAnswer: "B",
        explanation: "Fundamental analysis evaluates the underlying business to estimate its worth, rather than relying on price patterns.",
    },
    {
        questionKey: "intermediate-025",
        levelSlug: "intermediate",
        question: "What is 'technical analysis' mainly based on?",
        options: [
            { label: "A", value: "A company's annual report and audited financial statements for the latest year" },
            { label: "B", value: "The CEO's biography" },
            { label: "C", value: "Past price and volume patterns" },
            { label: "D", value: "Government spending data" },
        ],
        correctAnswer: "C",
        explanation: "Technical analysts study charts and trading data to try to anticipate price moves.",
    },
    {
        questionKey: "intermediate-026",
        levelSlug: "intermediate",
        question: "What does 'market capitalization' help investors compare?",
        options: [
            { label: "A", value: "The profit growth of two companies" },
            { label: "B", value: "The dividend schedules of two companies" },
            { label: "C", value: "The age of two companies" },
            { label: "D", value: "The relative size of companies, such as large-cap versus small-cap" },
        ],
        correctAnswer: "D",
        explanation: "Large caps tend to be more stable, small caps more volatile with greater growth potential.",
    },
    {
        questionKey: "intermediate-027",
        levelSlug: "intermediate",
        question: "What is a 'growth stock'?",
        options: [
            { label: "A", value: "A company that pays out the highest dividend of any firm in its industry" },
            { label: "B", value: "A stock with the lowest price per share" },
            { label: "C", value: "A company expected to expand earnings faster than average" },
            { label: "D", value: "A company that never reinvests profits" },
        ],
        correctAnswer: "C",
        explanation: "Growth companies usually reinvest profits to expand and often trade at higher valuations.",
    },
    {
        questionKey: "intermediate-028",
        levelSlug: "intermediate",
        question: "What is a 'value stock'?",
        options: [
            { label: "A", value: "A stock trading at a low price relative to its fundamentals" },
            { label: "B", value: "A stock with the highest possible dividend yield among all listed companies" },
            { label: "C", value: "A stock that is guaranteed to recover" },
            { label: "D", value: "A stock trading below one dollar" },
        ],
        correctAnswer: "A",
        explanation: "Value investors look for businesses the market may be underpricing relative to earnings, assets or cash flow.",
    },
    {
        questionKey: "intermediate-029",
        levelSlug: "intermediate",
        question: "What is the 'time value of money'?",
        options: [
            { label: "A", value: "Money loses all value after one year" },
            { label: "B", value: "Money gains value only when kept in cash" },
            { label: "C", value: "Money available now is worth more than the same amount later" },
            { label: "D", value: "Money is worth the same at any point in time" },
        ],
        correctAnswer: "C",
        explanation: "Because money can earn returns, receiving it sooner has greater value, which is why future cash flows are discounted.",
    },
    {
        questionKey: "intermediate-030",
        levelSlug: "intermediate",
        question: "What does a 'target-date fund' typically do?",
        options: [
            { label: "A", value: "Shifts toward safer assets as the target year approaches" },
            { label: "B", value: "Locks your money in place so it cannot be withdrawn until the target date" },
            { label: "C", value: "Invests only in one sector" },
            { label: "D", value: "Guarantees a set value on the target date" },
        ],
        correctAnswer: "A",
        explanation: "These funds automatically reduce stock exposure over time to lower risk near retirement.",
    },
    {
        questionKey: "intermediate-031",
        levelSlug: "intermediate",
        question: "What is the main difference between active and passive investing?",
        options: [
            { label: "A", value: "Active management costs less than passive management because of fewer trades" },
            { label: "B", value: "Active tries to beat the market; passive tries to match it" },
            { label: "C", value: "Passive never invests in stocks" },
            { label: "D", value: "Active always outperforms passive" },
        ],
        correctAnswer: "B",
        explanation: "Active managers pick securities hoping to outperform, usually at higher fees; passive funds track an index.",
    },
    {
        questionKey: "intermediate-032",
        levelSlug: "intermediate",
        question: "What is a 'yield curve'?",
        options: [
            { label: "A", value: "A line showing bond yields across different maturities" },
            { label: "B", value: "A chart of a stock's daily price" },
            { label: "C", value: "A graph of a company's dividends" },
            { label: "D", value: "A measure of employee turnover" },
        ],
        correctAnswer: "A",
        explanation: "The shape of the yield curve reflects expectations for growth, inflation and interest rates.",
    },
    {
        questionKey: "intermediate-033",
        levelSlug: "intermediate",
        question: "What does 'CPI' measure?",
        options: [
            { label: "A", value: "The total value of all the stocks that were traded on a particular exchange" },
            { label: "B", value: "The change in prices consumers pay for goods and services" },
            { label: "C", value: "A company's profit per investor" },
            { label: "D", value: "The central bank's interest rate" },
        ],
        correctAnswer: "B",
        explanation: "The Consumer Price Index is a widely used measure of inflation.",
    },
    {
        questionKey: "intermediate-034",
        levelSlug: "intermediate",
        question: "What is 'GDP'?",
        options: [
            { label: "A", value: "The total number of people who are employed across all industries in a country" },
            { label: "B", value: "The government's yearly budget deficit" },
            { label: "C", value: "The value of the stock market" },
            { label: "D", value: "The total value of goods and services produced in an economy" },
        ],
        correctAnswer: "D",
        explanation: "Gross domestic product measures the size of an economy's output over a period.",
    },
    {
        questionKey: "intermediate-035",
        levelSlug: "intermediate",
        question: "What typically happens to stock prices when interest rates rise sharply?",
        options: [
            { label: "A", value: "They always rise because savings pay more" },
            { label: "B", value: "They freeze until rates fall" },
            { label: "C", value: "They are unaffected in every case" },
            { label: "D", value: "They often fall as borrowing costs and discount rates increase" },
        ],
        correctAnswer: "D",
        explanation: "Higher rates raise company borrowing costs and reduce the present value of future earnings, which often pressures valuations.",
    },
    {
        questionKey: "intermediate-036",
        levelSlug: "intermediate",
        question: "How large is an emergency fund usually recommended to be?",
        options: [
            { label: "A", value: "About one week of entertainment spending set aside for each month of the year" },
            { label: "B", value: "About three to six months of essential living costs" },
            { label: "C", value: "Exactly one year of investment returns" },
            { label: "D", value: "Twice your annual salary" },
        ],
        correctAnswer: "B",
        explanation: "A common guideline is three to six months of necessary expenses, more if your income is unstable.",
    },
    {
        questionKey: "intermediate-037",
        levelSlug: "intermediate",
        question: "What is a 'bid-ask spread'?",
        options: [
            { label: "A", value: "The difference between the profits reported by two competing listed companies" },
            { label: "B", value: "The gap between the highest buy price and the lowest sell price" },
            { label: "C", value: "The commission a broker charges monthly" },
            { label: "D", value: "The yield difference between two bonds" },
        ],
        correctAnswer: "B",
        explanation: "A narrow spread signals a liquid market; a wide spread raises your cost to trade.",
    },
    {
        questionKey: "intermediate-038",
        levelSlug: "intermediate",
        question: "Why can high trading frequency hurt returns?",
        options: [
            { label: "A", value: "Markets close if you trade too often" },
            { label: "B", value: "Brokers reduce your gains by law" },
            { label: "C", value: "Costs and taxes add up and timing errors are common" },
            { label: "D", value: "Frequent trading is not allowed for individuals" },
        ],
        correctAnswer: "C",
        explanation: "Fees, spreads and taxes reduce profit, and attempting to time the market often leads to worse outcomes.",
    },
    {
        questionKey: "intermediate-039",
        levelSlug: "intermediate",
        question: "What does 'correlation' mean between two assets?",
        options: [
            { label: "A", value: "How closely their prices move together" },
            { label: "B", value: "How much each one pays in dividends" },
            { label: "C", value: "How much each of the two assets pays out in annual dividend income" },
            { label: "D", value: "How many investors own both" },
        ],
        correctAnswer: "A",
        explanation: "Low or negative correlation helps diversification because assets do not fall at the same time.",
    },
    {
        questionKey: "intermediate-040",
        levelSlug: "intermediate",
        question: "What happens in a 2-for-1 stock split?",
        options: [
            { label: "A", value: "Each share becomes two shares, and the price per share halves" },
            { label: "B", value: "The company doubles its total profits overnight because the share count rises" },
            { label: "C", value: "Shareholders receive twice the dividend" },
            { label: "D", value: "The company's market value doubles" },
        ],
        correctAnswer: "A",
        explanation: "A split changes the number of shares and the price per share, but total market value stays the same.",
    },
    {
        questionKey: "advanced-001",
        levelSlug: "advanced",
        question: "What does the Sharpe ratio measure?",
        options: [
            { label: "A", value: "The total return of a portfolio over one year" },
            { label: "B", value: "Excess return earned per unit of total risk" },
            { label: "C", value: "The percentage of a portfolio held in stocks" },
            { label: "D", value: "The dividend yield relative to the share price" },
        ],
        correctAnswer: "B",
        explanation: "Sharpe equals (portfolio return minus risk-free rate) divided by standard deviation, so higher means better risk-adjusted performance.",
    },
    {
        questionKey: "advanced-002",
        levelSlug: "advanced",
        question: "In the CAPM, what does a stock's expected return depend on?",
        options: [
            { label: "A", value: "The risk-free rate plus beta times the market risk premium" },
            { label: "B", value: "Its past dividend growth only" },
            { label: "C", value: "Its price-to-earnings ratio" },
            { label: "D", value: "The size of its trading volume" },
        ],
        correctAnswer: "A",
        explanation: "CAPM states expected return = risk-free rate + beta × (expected market return − risk-free rate).",
    },
    {
        questionKey: "advanced-003",
        levelSlug: "advanced",
        question: "What does bond 'duration' estimate?",
        options: [
            { label: "A", value: "The number of years that remain before the bond is first issued to the public" },
            { label: "B", value: "How sensitive a bond's price is to interest rate changes" },
            { label: "C", value: "The total coupons paid over its life" },
            { label: "D", value: "The credit rating of the issuer" },
        ],
        correctAnswer: "B",
        explanation: "Longer duration means larger price moves for a given change in rates.",
    },
    {
        questionKey: "advanced-004",
        levelSlug: "advanced",
        question: "A bond has a duration of 5 years. About how much would its price fall if rates rise by 1 percentage point?",
        options: [
            { label: "A", value: "About 5%" },
            { label: "B", value: "About 1%" },
            { label: "C", value: "About 0.2%" },
            { label: "D", value: "About 50%" },
        ],
        correctAnswer: "A",
        explanation: "Price change is approximately minus duration times the change in yield: 5 × 1% = 5%.",
    },
    {
        questionKey: "advanced-005",
        levelSlug: "advanced",
        question: "What is a call option?",
        options: [
            { label: "A", value: "The obligation to sell an asset to another party at any time before expiration" },
            { label: "B", value: "The right to sell an asset at a set price" },
            { label: "C", value: "The right, not the obligation, to buy an asset at a set price" },
            { label: "D", value: "A loan to purchase shares on margin" },
        ],
        correctAnswer: "C",
        explanation: "A call gives its holder the right to buy at the strike price before expiration; the buyer's maximum loss is the premium.",
    },
    {
        questionKey: "advanced-006",
        levelSlug: "advanced",
        question: "What is a put option?",
        options: [
            { label: "A", value: "The right, not the obligation, to sell an asset at a set price" },
            { label: "B", value: "The right to buy an asset at a set price" },
            { label: "C", value: "An obligation to buy an asset in the future" },
            { label: "D", value: "A bond that pays variable interest" },
        ],
        correctAnswer: "A",
        explanation: "A put gains value as the underlying price falls, so it is often used as portfolio insurance.",
    },
    {
        questionKey: "advanced-007",
        levelSlug: "advanced",
        question: "What is the maximum loss for the buyer of a call option?",
        options: [
            { label: "A", value: "The premium paid for the option" },
            { label: "B", value: "Unlimited, as the stock can rise forever" },
            { label: "C", value: "The full strike price times 100" },
            { label: "D", value: "Nothing, since options cannot lose value" },
        ],
        correctAnswer: "A",
        explanation: "The buyer can lose at most the premium; losses are capped, unlike the seller of an uncovered call.",
    },
    {
        questionKey: "advanced-008",
        levelSlug: "advanced",
        question: "Why is selling an uncovered (naked) call considered very risky?",
        options: [
            { label: "A", value: "The premium received must be repaid immediately" },
            { label: "B", value: "It is illegal for all investors" },
            { label: "C", value: "The option cannot be closed once opened" },
            { label: "D", value: "Potential losses are theoretically unlimited" },
        ],
        correctAnswer: "D",
        explanation: "If the underlying price rises sharply, the seller must deliver shares at the lower strike, with no cap on the loss.",
    },
    {
        questionKey: "advanced-009",
        levelSlug: "advanced",
        question: "What does the efficient frontier represent?",
        options: [
            { label: "A", value: "The cheapest portfolios available to buy after fees and trading costs are counted" },
            { label: "B", value: "A list of stocks recommended by analysts" },
            { label: "C", value: "Portfolios offering the highest expected return for each level of risk" },
            { label: "D", value: "The point where a portfolio has zero risk" },
        ],
        correctAnswer: "C",
        explanation: "Modern portfolio theory shows diversified portfolios along the frontier are optimal; anything below it takes risk without enough return.",
    },
    {
        questionKey: "advanced-010",
        levelSlug: "advanced",
        question: "What does a negative correlation between two assets imply?",
        options: [
            { label: "A", value: "They tend to lose their value together during the same market downturns" },
            { label: "B", value: "They tend to move in opposite directions" },
            { label: "C", value: "They have identical volatility" },
            { label: "D", value: "One of them must be a bond" },
        ],
        correctAnswer: "B",
        explanation: "Negatively correlated assets can reduce portfolio volatility because one may rise when the other falls.",
    },
    {
        questionKey: "advanced-011",
        levelSlug: "advanced",
        question: "What is free cash flow?",
        options: [
            { label: "A", value: "Net income plus dividends paid" },
            { label: "B", value: "Total revenue minus cost of goods sold" },
            { label: "C", value: "Operating cash flow minus capital expenditures" },
            { label: "D", value: "The cash a company holds at year-end" },
        ],
        correctAnswer: "C",
        explanation: "Free cash flow is the cash left after maintaining and growing the asset base, available to investors.",
    },
    {
        questionKey: "advanced-012",
        levelSlug: "advanced",
        question: "In a discounted cash flow (DCF) valuation, what happens to value if the discount rate increases?",
        options: [
            { label: "A", value: "The estimated value increases" },
            { label: "B", value: "The estimated value decreases" },
            { label: "C", value: "The estimated value is unchanged" },
            { label: "D", value: "The estimated value becomes zero" },
        ],
        correctAnswer: "B",
        explanation: "Higher discount rates reduce the present value of future cash flows.",
    },
    {
        questionKey: "advanced-013",
        levelSlug: "advanced",
        question: "What does return on equity (ROE) measure?",
        options: [
            { label: "A", value: "Dividends paid out to shareholders relative to the current share price of the stock" },
            { label: "B", value: "Profit generated relative to shareholders' equity" },
            { label: "C", value: "Debt relative to total assets" },
            { label: "D", value: "Revenue growth relative to last year" },
        ],
        correctAnswer: "B",
        explanation: "ROE equals net income divided by shareholders' equity and shows how efficiently equity is used to earn profit.",
    },
    {
        questionKey: "advanced-014",
        levelSlug: "advanced",
        question: "Why is EV/EBITDA often used to compare companies?",
        options: [
            { label: "A", value: "It always gives the true and final value of a company after all adjustments are made" },
            { label: "B", value: "It excludes all operating costs" },
            { label: "C", value: "It shows only the company's debt" },
            { label: "D", value: "It is less affected by capital structure and accounting choices" },
        ],
        correctAnswer: "D",
        explanation: "Enterprise value includes debt and equity, and EBITDA ignores interest, tax and depreciation, making companies with different financing easier to compare.",
    },
    {
        questionKey: "advanced-015",
        levelSlug: "advanced",
        question: "What is a 'margin of safety' in value investing?",
        options: [
            { label: "A", value: "Borrowing against stocks to buy more" },
            { label: "B", value: "Holding at least 50% in cash" },
            { label: "C", value: "Buying at a price well below estimated intrinsic value" },
            { label: "D", value: "A broker's minimum account balance" },
        ],
        correctAnswer: "C",
        explanation: "A margin of safety protects against errors in estimates and bad luck by demanding a discount to intrinsic value.",
    },
    {
        questionKey: "advanced-016",
        levelSlug: "advanced",
        question: "What is leverage?",
        options: [
            { label: "A", value: "Investing only your own savings" },
            { label: "B", value: "Using borrowed money to increase exposure to an investment" },
            { label: "C", value: "Investing only your own savings without borrowing against any of your holdings" },
            { label: "D", value: "Spreading money across many sectors" },
        ],
        correctAnswer: "B",
        explanation: "Leverage magnifies both gains and losses, and can cause losses larger than your own capital.",
    },
    {
        questionKey: "advanced-017",
        levelSlug: "advanced",
        question: "What is a margin call?",
        options: [
            { label: "A", value: "A phone call from your broker to confirm that a recent trade was executed correctly" },
            { label: "B", value: "A bonus paid when profits rise" },
            { label: "C", value: "A notice that a dividend is coming" },
            { label: "D", value: "A demand to add funds or sell assets when account equity falls too low" },
        ],
        correctAnswer: "D",
        explanation: "If the value of leveraged positions falls, brokers require more collateral or will liquidate positions.",
    },
    {
        questionKey: "advanced-018",
        levelSlug: "advanced",
        question: "What does 'short selling' involve?",
        options: [
            { label: "A", value: "Selling shares you have held for less than a year" },
            { label: "B", value: "Buying shares with a short-term loan" },
            { label: "C", value: "Selling a stock immediately after an IPO" },
            { label: "D", value: "Selling borrowed shares hoping to buy them back cheaper" },
        ],
        correctAnswer: "D",
        explanation: "Short sellers profit when prices fall, but losses are theoretically unlimited if the price rises.",
    },
    {
        questionKey: "advanced-019",
        levelSlug: "advanced",
        question: "What is 'maximum drawdown'?",
        options: [
            { label: "A", value: "The largest single-day gain that a portfolio recorded over its entire history to date" },
            { label: "B", value: "The amount withdrawn from a retirement account in a year" },
            { label: "C", value: "The largest peak-to-trough decline in a portfolio's value" },
            { label: "D", value: "The lowest dividend ever paid" },
        ],
        correctAnswer: "C",
        explanation: "Drawdown shows how deep losses have gone and how painful an investment can be to hold.",
    },
    {
        questionKey: "advanced-020",
        levelSlug: "advanced",
        question: "What is 'sequence-of-returns risk'?",
        options: [
            { label: "A", value: "The risk that poor returns early in retirement damage the portfolio" },
            { label: "B", value: "The risk that annual returns arrive in an unusual order that confuses the reporting" },
            { label: "C", value: "The risk that dividends are paid late" },
            { label: "D", value: "The risk that bonds mature in a different year" },
        ],
        correctAnswer: "A",
        explanation: "Withdrawing during early losses locks in declines, so the order of returns matters even with the same average return.",
    },
    {
        questionKey: "advanced-021",
        levelSlug: "advanced",
        question: "What is tax-loss harvesting?",
        options: [
            { label: "A", value: "Buying stocks only before tax season" },
            { label: "B", value: "Selling losing investments to offset taxable gains" },
            { label: "C", value: "Moving money to another country" },
            { label: "D", value: "Delaying all sales until retirement" },
        ],
        correctAnswer: "B",
        explanation: "Realized losses can reduce taxes on gains, though rules like the wash-sale rule limit repurchasing the same asset.",
    },
    {
        questionKey: "advanced-022",
        levelSlug: "advanced",
        question: "What does the wash-sale rule prevent?",
        options: [
            { label: "A", value: "Claiming a tax loss while buying back the same security shortly after" },
            { label: "B", value: "Selling any stock within a year of buying it, in order to claim a short-term gain" },
            { label: "C", value: "Buying more than one fund in a day" },
            { label: "D", value: "Receiving dividends from foreign companies" },
        ],
        correctAnswer: "A",
        explanation: "In the US, losses are disallowed if you buy a substantially identical security within 30 days before or after the sale.",
    },
    {
        questionKey: "advanced-023",
        levelSlug: "advanced",
        question: "What is 'loss aversion'?",
        options: [
            { label: "A", value: "A strategy of avoiding all investments so that no loss can ever be recorded at all" },
            { label: "B", value: "A rule requiring stop-loss orders" },
            { label: "C", value: "A type of insurance against falling prices" },
            { label: "D", value: "The tendency to feel losses more strongly than equal gains" },
        ],
        correctAnswer: "D",
        explanation: "Behavioral research shows losses hurt roughly twice as much as gains please, which can lead to poor decisions such as selling at the bottom.",
    },
    {
        questionKey: "advanced-024",
        levelSlug: "advanced",
        question: "What is 'confirmation bias' for an investor?",
        options: [
            { label: "A", value: "Confirming every trade by phone" },
            { label: "B", value: "Selling after a price confirmation" },
            { label: "C", value: "Favoring information that supports existing beliefs" },
            { label: "D", value: "Trusting only government data" },
        ],
        correctAnswer: "C",
        explanation: "Seeking agreeing evidence leads investors to ignore warning signs about positions they like.",
    },
    {
        questionKey: "advanced-025",
        levelSlug: "advanced",
        question: "What is a REIT?",
        options: [
            { label: "A", value: "A government bond that is backed by property holdings and pays a fixed coupon each year" },
            { label: "B", value: "A savings account for home buyers" },
            { label: "C", value: "A fund that invests only in mortgages for individuals" },
            { label: "D", value: "A company that owns income-producing real estate and pays out most income" },
        ],
        correctAnswer: "D",
        explanation: "REITs let investors earn real estate income without owning property directly, and they must distribute most taxable income.",
    },
    {
        questionKey: "advanced-026",
        levelSlug: "advanced",
        question: "What is 'standard deviation' used for in portfolio analysis?",
        options: [
            { label: "A", value: "Counting how many different stocks and bonds are held within a particular portfolio" },
            { label: "B", value: "Calculating the dividend yield" },
            { label: "C", value: "Determining a bond's coupon rate" },
            { label: "D", value: "Measuring the variability of returns around the average" },
        ],
        correctAnswer: "D",
        explanation: "A higher standard deviation indicates returns that are spread more widely, meaning greater volatility.",
    },
    {
        questionKey: "advanced-027",
        levelSlug: "advanced",
        question: "What does an inverted yield curve often signal?",
        options: [
            { label: "A", value: "A guaranteed stock market rally" },
            { label: "B", value: "Investors expect slower growth or falling rates ahead" },
            { label: "C", value: "That inflation will fall to zero" },
            { label: "D", value: "That all bonds will default" },
        ],
        correctAnswer: "B",
        explanation: "When short-term yields exceed long-term yields, it has often preceded recessions, though timing varies.",
    },
    {
        questionKey: "advanced-028",
        levelSlug: "advanced",
        question: "What is 'convexity' in bond analysis?",
        options: [
            { label: "A", value: "The difference between a bond's face value and its current market price in the market" },
            { label: "B", value: "The number of coupons left to be paid" },
            { label: "C", value: "The tax treatment of coupon income" },
            { label: "D", value: "How a bond's duration changes as interest rates change" },
        ],
        correctAnswer: "D",
        explanation: "Convexity refines duration estimates for large rate moves; positive convexity benefits the bond holder.",
    },
    {
        questionKey: "advanced-029",
        levelSlug: "advanced",
        question: "What is a covered call strategy?",
        options: [
            { label: "A", value: "Buying call options with borrowed money to increase the exposure to a rising stock" },
            { label: "B", value: "Selling calls without owning the stock" },
            { label: "C", value: "Owning the stock and selling call options against it" },
            { label: "D", value: "Buying the stock and a put with different expiries" },
        ],
        correctAnswer: "C",
        explanation: "Covered calls generate premium income but cap upside above the strike price.",
    },
    {
        questionKey: "advanced-030",
        levelSlug: "advanced",
        question: "What does 'alpha' represent?",
        options: [
            { label: "A", value: "Return above what the level of risk (beta) would predict" },
            { label: "B", value: "The volatility of the overall market" },
            { label: "C", value: "The risk-free rate of return" },
            { label: "D", value: "The total fees paid on a fund" },
        ],
        correctAnswer: "A",
        explanation: "Positive alpha means the manager or strategy added value beyond market exposure.",
    },
    {
        questionKey: "advanced-031",
        levelSlug: "advanced",
        question: "What is a 'factor' in factor investing, such as value or momentum?",
        options: [
            { label: "A", value: "The founder of a company and the share of the business that the founder still holds" },
            { label: "B", value: "A characteristic historically linked to differences in returns" },
            { label: "C", value: "A hidden fee in a fund" },
            { label: "D", value: "A rule from the stock exchange" },
        ],
        correctAnswer: "B",
        explanation: "Factors are persistent drivers of returns that investors target systematically, though they can underperform for years.",
    },
    {
        questionKey: "advanced-032",
        levelSlug: "advanced",
        question: "What is the main risk of concentrating a portfolio in a single sector?",
        options: [
            { label: "A", value: "Dividends are always lower for companies that are found in a single industry sector" },
            { label: "B", value: "Regulators limit trading in the sector" },
            { label: "C", value: "A downturn in that sector can hurt the entire portfolio" },
            { label: "D", value: "Funds in that sector cannot be sold" },
        ],
        correctAnswer: "C",
        explanation: "Concentration removes the diversification benefit across business types, increasing specific-risk exposure.",
    },
    {
        questionKey: "advanced-033",
        levelSlug: "advanced",
        question: "What does 'expected value' mean for an investment decision?",
        options: [
            { label: "A", value: "The most likely single outcome" },
            { label: "B", value: "The best possible outcome" },
            { label: "C", value: "The price the market is offering" },
            { label: "D", value: "The probability-weighted average of possible outcomes" },
        ],
        correctAnswer: "D",
        explanation: "Expected value multiplies each outcome by its probability and sums them, helping compare uncertain choices.",
    },
    {
        questionKey: "advanced-034",
        levelSlug: "advanced",
        question: "Why can rising interest rates hurt long-duration growth stocks the most?",
        options: [
            { label: "A", value: "Their value depends on cash flows far in the future, which are discounted more" },
            { label: "B", value: "They must repay all of their outstanding debt immediately when interest rates move up" },
            { label: "C", value: "Their dividends are always cut to zero" },
            { label: "D", value: "Their share counts automatically rise" },
        ],
        correctAnswer: "A",
        explanation: "The higher discount rate shrinks the present value of distant earnings, lowering valuations.",
    },
    {
        questionKey: "advanced-035",
        levelSlug: "advanced",
        question: "What is 'real return'?",
        options: [
            { label: "A", value: "Return before any management fees or trading costs have been deducted from the account" },
            { label: "B", value: "Return earned only from dividends" },
            { label: "C", value: "Return guaranteed by the issuer" },
            { label: "D", value: "Return after adjusting for inflation" },
        ],
        correctAnswer: "D",
        explanation: "A 6% nominal return with 3% inflation gives roughly a 3% real return in purchasing-power terms.",
    },
    {
        questionKey: "advanced-036",
        levelSlug: "advanced",
        question: "What is 'survivorship bias' in fund performance data?",
        options: [
            { label: "A", value: "Failed funds disappear from the data, making averages look better" },
            { label: "B", value: "Funds survive only if they hold bonds" },
            { label: "C", value: "Funds always last longer than their managers" },
            { label: "D", value: "Only large funds are listed in databases" },
        ],
        correctAnswer: "A",
        explanation: "Ignoring closed or merged funds overstates historical returns because only the survivors remain in the sample.",
    },
    {
        questionKey: "advanced-037",
        levelSlug: "advanced",
        question: "What does 'total return' include?",
        options: [
            { label: "A", value: "Only the change in the share price, excluding any dividends or interest that were paid" },
            { label: "B", value: "Price change plus dividends or interest" },
            { label: "C", value: "Only dividends received" },
            { label: "D", value: "Price change minus taxes owed" },
        ],
        correctAnswer: "B",
        explanation: "Total return captures all sources of return from holding an investment, assuming income is reinvested.",
    },
    {
        questionKey: "advanced-038",
        levelSlug: "advanced",
        question: "What is the primary purpose of hedging?",
        options: [
            { label: "A", value: "Maximizing profits without taking any risk, by locking in gains with a guaranteed contract" },
            { label: "B", value: "Increasing leverage on the portfolio" },
            { label: "C", value: "Reducing exposure to an unwanted risk" },
            { label: "D", value: "Avoiding all taxes" },
        ],
        correctAnswer: "C",
        explanation: "Hedges like options or futures offset potential losses, usually at a cost that reduces expected return.",
    },
    {
        questionKey: "advanced-039",
        levelSlug: "advanced",
        question: "What is 'dollar-weighted' versus 'time-weighted' return mostly about?",
        options: [
            { label: "A", value: "Whether the return is measured in dollars or euros" },
            { label: "B", value: "Whether a fund pays dividends" },
            { label: "C", value: "Whether the timing of your contributions affects the measured return" },
            { label: "D", value: "Whether you hold stocks or bonds" },
        ],
        correctAnswer: "C",
        explanation: "Time-weighted return removes cash flow timing to judge the manager; dollar-weighted shows your actual experience.",
    },
    {
        questionKey: "advanced-040",
        levelSlug: "advanced",
        question: "What is the 'risk-free rate' usually approximated by?",
        options: [
            { label: "A", value: "The yield on short-term government bills" },
            { label: "B", value: "The average return of the stock market over the past ten years, adjusted for inflation" },
            { label: "C", value: "The rate on a corporate junk bond" },
            { label: "D", value: "The dividend yield of blue-chip stocks" },
        ],
        correctAnswer: "A",
        explanation: "Short-term government securities from stable issuers carry minimal default risk and serve as the baseline return in models like CAPM and Sharpe.",
    },
    {
        questionKey: "expert-001",
        levelSlug: "expert",
        question: "In the Black-Scholes model, which input is NOT directly observable and must be estimated?",
        options: [
            { label: "A", value: "Current price of the underlying asset" },
            { label: "B", value: "The option's strike price" },
            { label: "C", value: "Volatility of the underlying asset" },
            { label: "D", value: "Time remaining until expiration" },
        ],
        correctAnswer: "C",
        explanation: "Spot price, strike and time are known; volatility must be estimated, which is why implied volatility is quoted from market prices.",
    },
    {
        questionKey: "expert-002",
        levelSlug: "expert",
        question: "What does 'implied volatility' represent?",
        options: [
            { label: "A", value: "The volatility the stock had last year" },
            { label: "B", value: "The volatility guaranteed by the exchange" },
            { label: "C", value: "The volatility the market is pricing into an option" },
            { label: "D", value: "The difference between bid and ask prices" },
        ],
        correctAnswer: "C",
        explanation: "It is the volatility that, put into a pricing model, reproduces the option's observed market price.",
    },
    {
        questionKey: "expert-003",
        levelSlug: "expert",
        question: "What does 'delta' measure for an option?",
        options: [
            { label: "A", value: "The time value that remains in the option before it expires" },
            { label: "B", value: "The change in price for a 1% change in volatility" },
            { label: "C", value: "The total premium paid" },
            { label: "D", value: "The change in option price for a $1 move in the underlying" },
        ],
        correctAnswer: "D",
        explanation: "A call delta of 0.6 means the option gains about $0.60 when the underlying rises by $1.",
    },
    {
        questionKey: "expert-004",
        levelSlug: "expert",
        question: "Why does an option lose value as expiration approaches, all else equal?",
        options: [
            { label: "A", value: "Time value decays, an effect measured by theta" },
            { label: "B", value: "The strike price drops automatically" },
            { label: "C", value: "The strike price is lowered automatically as the date approaches" },
            { label: "D", value: "Volatility always falls to zero" },
        ],
        correctAnswer: "A",
        explanation: "Option premium includes time value that shrinks to zero at expiration.",
    },
    {
        questionKey: "expert-005",
        levelSlug: "expert",
        question: "What is a 'long straddle'?",
        options: [
            { label: "A", value: "Selling a call and buying a put at different strikes" },
            { label: "B", value: "Buying a call and a put with the same strike and expiry" },
            { label: "C", value: "Holding a stock and selling a call" },
            { label: "D", value: "Buying two calls with different expiries" },
        ],
        correctAnswer: "B",
        explanation: "A straddle profits from a large move in either direction but loses if the price stays near the strike.",
    },
    {
        questionKey: "expert-006",
        levelSlug: "expert",
        question: "What is the maximum loss on a long put option position?",
        options: [
            { label: "A", value: "The strike price minus the premium" },
            { label: "B", value: "Unlimited if the stock rises" },
            { label: "C", value: "The premium paid" },
            { label: "D", value: "Zero, since puts cannot lose" },
        ],
        correctAnswer: "C",
        explanation: "The buyer's risk is limited to the premium, as the right need not be exercised.",
    },
    {
        questionKey: "expert-007",
        levelSlug: "expert",
        question: "What is a 'credit spread' in options?",
        options: [
            { label: "A", value: "The difference between two bonds' yields" },
            { label: "B", value: "A margin loan that charges extra interest when your account balance runs low" },
            { label: "C", value: "A fee for opening an options account" },
            { label: "D", value: "Selling one option and buying another to receive a net premium" },
        ],
        correctAnswer: "D",
        explanation: "The seller takes in more premium than paid, with defined risk limited by the purchased option.",
    },
    {
        questionKey: "expert-008",
        levelSlug: "expert",
        question: "What does 'put-call parity' imply?",
        options: [
            { label: "A", value: "European call and put prices are linked through the underlying price and strike" },
            { label: "B", value: "Calls and puts always have equal prices" },
            { label: "C", value: "Calls and puts on the same stock and strike always trade at exactly equal prices" },
            { label: "D", value: "Options never trade above intrinsic value" },
        ],
        correctAnswer: "A",
        explanation: "The relationship C − P = S − K·e^(−rT) prevents arbitrage between a European call, put and the underlying.",
    },
    {
        questionKey: "expert-009",
        levelSlug: "expert",
        question: "What is 'basis risk' in hedging?",
        options: [
            { label: "A", value: "The risk that the hedge is too cheap" },
            { label: "B", value: "The risk of borrowing at a fixed rate" },
            { label: "C", value: "The risk that dividends are cancelled" },
            { label: "D", value: "The risk that the hedge instrument does not move exactly with the hedged asset" },
        ],
        correctAnswer: "D",
        explanation: "A hedge using a related but non-identical instrument can leave residual exposure.",
    },
    {
        questionKey: "expert-010",
        levelSlug: "expert",
        question: "What is a futures contract?",
        options: [
            { label: "A", value: "A right to buy an asset at a set price without any obligation to do so" },
            { label: "B", value: "An agreement to buy or sell an asset at a set price on a future date" },
            { label: "C", value: "A bond paying interest each quarter" },
            { label: "D", value: "A share of ownership in an exchange" },
        ],
        correctAnswer: "B",
        explanation: "Futures are obligations settled daily by marking to market, used for hedging and speculation.",
    },
    {
        questionKey: "expert-011",
        levelSlug: "expert",
        question: "What does 'contango' describe?",
        options: [
            { label: "A", value: "Futures prices above the current spot price" },
            { label: "B", value: "Futures prices below the current spot price" },
            { label: "C", value: "A market with no trading volume" },
            { label: "D", value: "A market in which trading volume has fallen to nearly nothing" },
        ],
        correctAnswer: "A",
        explanation: "In contango, longer-dated futures cost more than spot, so rolling long positions can create negative roll yield.",
    },
    {
        questionKey: "expert-012",
        levelSlug: "expert",
        question: "What is the main idea behind 'risk parity' portfolios?",
        options: [
            { label: "A", value: "Allocating equal dollars to every asset" },
            { label: "B", value: "Allocating so each asset contributes similar risk" },
            { label: "C", value: "Holding only the lowest-risk bonds" },
            { label: "D", value: "Matching the weights of the stock index" },
        ],
        correctAnswer: "B",
        explanation: "Risk parity balances risk contributions, which often means holding more bonds and using leverage to target a return.",
    },
    {
        questionKey: "expert-013",
        levelSlug: "expert",
        question: "What is the Kelly criterion used for?",
        options: [
            { label: "A", value: "Calculating the yield to maturity of a bond from its market price" },
            { label: "B", value: "Sizing a bet or position to maximize long-term growth" },
            { label: "C", value: "Setting the strike price of options" },
            { label: "D", value: "Valuing a company's brand" },
        ],
        correctAnswer: "B",
        explanation: "Kelly gives the fraction of capital to risk for the highest geometric growth, though full Kelly is often considered too aggressive.",
    },
    {
        questionKey: "expert-014",
        levelSlug: "expert",
        question: "What is 'value at risk' (VaR)?",
        options: [
            { label: "A", value: "A loss threshold not expected to be exceeded at a given confidence level" },
            { label: "B", value: "The largest possible loss that a portfolio could suffer in any single day" },
            { label: "C", value: "The average loss on a down day" },
            { label: "D", value: "The expected profit over a year" },
        ],
        correctAnswer: "A",
        explanation: "A 95% one-day VaR of $1M means losses should exceed $1M only about 5% of days, but says nothing about how bad those days can be.",
    },
    {
        questionKey: "expert-015",
        levelSlug: "expert",
        question: "What is a key weakness of VaR?",
        options: [
            { label: "A", value: "It can only be used for bonds" },
            { label: "B", value: "It always overstates risk" },
            { label: "C", value: "It requires no assumptions" },
            { label: "D", value: "It does not describe the size of losses beyond the threshold" },
        ],
        correctAnswer: "D",
        explanation: "VaR ignores tail severity; measures like expected shortfall capture the average loss beyond the threshold.",
    },
    {
        questionKey: "expert-016",
        levelSlug: "expert",
        question: "What does 'expected shortfall' (CVaR) measure?",
        options: [
            { label: "A", value: "The average loss in the worst-case tail beyond VaR" },
            { label: "B", value: "The probability that a portfolio will make a profit over the next year" },
            { label: "C", value: "The difference between two portfolios' returns" },
            { label: "D", value: "The expected dividend cut" },
        ],
        correctAnswer: "A",
        explanation: "CVaR averages outcomes past the VaR cutoff, giving a better sense of tail risk.",
    },
    {
        questionKey: "expert-017",
        levelSlug: "expert",
        question: "What is 'fat tail' risk?",
        options: [
            { label: "A", value: "Extreme outcomes occur more often than a normal distribution predicts" },
            { label: "B", value: "Outcomes cluster tightly around the average with very few large moves" },
            { label: "C", value: "Returns are guaranteed to be positive" },
            { label: "D", value: "Fees are higher at the end of the year" },
        ],
        correctAnswer: "A",
        explanation: "Financial returns have heavier tails than a bell curve, so crashes happen more often than simple models suggest.",
    },
    {
        questionKey: "expert-018",
        levelSlug: "expert",
        question: "What does a Treynor ratio use as its risk measure?",
        options: [
            { label: "A", value: "Standard deviation" },
            { label: "B", value: "Maximum drawdown" },
            { label: "C", value: "Beta" },
            { label: "D", value: "Tracking error" },
        ],
        correctAnswer: "C",
        explanation: "Treynor divides excess return by beta, making it suited to well-diversified portfolios where market risk dominates.",
    },
    {
        questionKey: "expert-019",
        levelSlug: "expert",
        question: "What does 'tracking error' measure?",
        options: [
            { label: "A", value: "The mistakes made when placing orders" },
            { label: "B", value: "The variability of a portfolio's returns relative to its benchmark" },
            { label: "C", value: "The error in an earnings forecast" },
            { label: "D", value: "The fee difference between two funds" },
        ],
        correctAnswer: "B",
        explanation: "Low tracking error means a fund closely follows its benchmark; active funds have higher tracking error by design.",
    },
    {
        questionKey: "expert-020",
        levelSlug: "expert",
        question: "What is the information ratio?",
        options: [
            { label: "A", value: "Total return divided by the fund's expense ratio over the same period" },
            { label: "B", value: "Dividend divided by price" },
            { label: "C", value: "Excess return over a benchmark divided by tracking error" },
            { label: "D", value: "Earnings divided by revenue" },
        ],
        correctAnswer: "C",
        explanation: "It judges how consistently a manager adds value over a benchmark per unit of active risk.",
    },
    {
        questionKey: "expert-021",
        levelSlug: "expert",
        question: "What is WACC?",
        options: [
            { label: "A", value: "The average dividend yield paid by all of the companies in an index" },
            { label: "B", value: "The weighted average of a fund's fees" },
            { label: "C", value: "The interest rate on a company's loans only" },
            { label: "D", value: "The blended cost of a company's debt and equity financing" },
        ],
        correctAnswer: "D",
        explanation: "WACC weights the cost of equity and after-tax cost of debt by their share of capital and is commonly used as the DCF discount rate.",
    },
    {
        questionKey: "expert-022",
        levelSlug: "expert",
        question: "Why is the cost of debt usually lower than the cost of equity?",
        options: [
            { label: "A", value: "Debt has no risk at all" },
            { label: "B", value: "Lenders have priority claims, so they accept lower returns" },
            { label: "C", value: "Equity holders are paid first" },
            { label: "D", value: "Governments subsidize all loans" },
        ],
        correctAnswer: "B",
        explanation: "Debt holders are paid before shareholders in a liquidation, so equity requires a higher return for greater risk.",
    },
    {
        questionKey: "expert-023",
        levelSlug: "expert",
        question: "What does a high 'interest coverage ratio' indicate?",
        options: [
            { label: "A", value: "A company holds so much idle cash that it cannot invest it usefully" },
            { label: "B", value: "A company pays high dividends" },
            { label: "C", value: "A company has no debt at all" },
            { label: "D", value: "A company earns plenty to cover its interest payments" },
        ],
        correctAnswer: "D",
        explanation: "It equals operating earnings divided by interest expense; higher values mean greater safety against defaulting.",
    },
    {
        questionKey: "expert-024",
        levelSlug: "expert",
        question: "What is 'goodwill' on a balance sheet?",
        options: [
            { label: "A", value: "The company's reputation among customers, valued by the market" },
            { label: "B", value: "The company's reputation among its customers, as estimated by the market" },
            { label: "C", value: "The premium paid in an acquisition over the fair value of net assets" },
            { label: "D", value: "The value of the company's brand created internally" },
        ],
        correctAnswer: "C",
        explanation: "Goodwill arises only from acquisitions and is tested for impairment; internally built brand value is not recorded.",
    },
    {
        questionKey: "expert-025",
        levelSlug: "expert",
        question: "What does accrual accounting record?",
        options: [
            { label: "A", value: "Only cash received and paid" },
            { label: "B", value: "Revenues and expenses when earned or incurred, not when cash moves" },
            { label: "C", value: "Only items paid in advance" },
            { label: "D", value: "Only expenses" },
        ],
        correctAnswer: "B",
        explanation: "Accrual accounting matches income and costs to the period they relate to, which can differ from operating cash flow.",
    },
    {
        questionKey: "expert-026",
        levelSlug: "expert",
        question: "Why is an earnings number far above operating cash flow a warning sign?",
        options: [
            { label: "A", value: "It proves the company is very efficient" },
            { label: "B", value: "Profits may rely on accruals rather than real cash" },
            { label: "C", value: "It proves the company is converting sales into profit very efficiently" },
            { label: "D", value: "It means the company has no competitors" },
        ],
        correctAnswer: "B",
        explanation: "Persistent gaps between earnings and cash can indicate aggressive accounting or poor earnings quality.",
    },
    {
        questionKey: "expert-027",
        levelSlug: "expert",
        question: "What is a 'stock buyback' intended to do?",
        options: [
            { label: "A", value: "Raise fresh cash for the business by issuing additional new shares" },
            { label: "B", value: "Increase the company's debt level" },
            { label: "C", value: "Lower the price of the stock deliberately" },
            { label: "D", value: "Return capital by reducing the number of shares outstanding" },
        ],
        correctAnswer: "D",
        explanation: "Buybacks raise earnings per share by shrinking the share count, if done at sensible prices.",
    },
    {
        questionKey: "expert-028",
        levelSlug: "expert",
        question: "What is the effect of share dilution on existing shareholders?",
        options: [
            { label: "A", value: "Their ownership percentage increases" },
            { label: "B", value: "Their dividends are always doubled" },
            { label: "C", value: "Their ownership percentage decreases" },
            { label: "D", value: "Their shares are cancelled" },
        ],
        correctAnswer: "C",
        explanation: "Issuing new shares spreads profits over more shares, reducing each holder's ownership stake.",
    },
    {
        questionKey: "expert-029",
        levelSlug: "expert",
        question: "What does 'operating leverage' mean?",
        options: [
            { label: "A", value: "Borrowing money against the company's operating assets to fund growth" },
            { label: "B", value: "Paying managers based on profits" },
            { label: "C", value: "Having a lot of cash on hand" },
            { label: "D", value: "High fixed costs magnify profit changes when sales change" },
        ],
        correctAnswer: "D",
        explanation: "With high fixed costs, a small change in revenue causes a larger change in operating profit.",
    },
    {
        questionKey: "expert-030",
        levelSlug: "expert",
        question: "What is the DuPont analysis of ROE?",
        options: [
            { label: "A", value: "Dividing the return on equity by the current rate of inflation" },
            { label: "B", value: "Comparing ROE to the risk-free rate" },
            { label: "C", value: "Splitting ROE into dividends and buybacks" },
            { label: "D", value: "Breaking ROE into margin, asset turnover and leverage" },
        ],
        correctAnswer: "D",
        explanation: "ROE = net margin × asset turnover × equity multiplier, showing whether returns come from profitability, efficiency or debt.",
    },
    {
        questionKey: "expert-031",
        levelSlug: "expert",
        question: "What is a 'moat' in investing?",
        options: [
            { label: "A", value: "A fee charged to protect a fund" },
            { label: "B", value: "A durable competitive advantage that protects profits" },
            { label: "C", value: "A legal limit on shareholders" },
            { label: "D", value: "A temporary fall in price" },
        ],
        correctAnswer: "B",
        explanation: "Moats such as brand, network effects or cost advantages help sustain high returns on capital.",
    },
    {
        questionKey: "expert-032",
        levelSlug: "expert",
        question: "What is 'mean reversion'?",
        options: [
            { label: "A", value: "The tendency of stock markets to keep rising at a steady pace forever without declines" },
            { label: "B", value: "The tendency of prices or ratios to move back toward long-run averages" },
            { label: "C", value: "The idea that prices follow a straight line" },
            { label: "D", value: "The practice of averaging down on losses" },
        ],
        correctAnswer: "B",
        explanation: "Mean reversion underlies many valuation strategies but can take far longer than investors expect.",
    },
    {
        questionKey: "expert-033",
        levelSlug: "expert",
        question: "What is 'momentum' as an investment factor?",
        options: [
            { label: "A", value: "Recent winners tend to crash immediately after their strongest run" },
            { label: "B", value: "Stocks with low prices rise fastest" },
            { label: "C", value: "Recent winners tend to keep outperforming for a time" },
            { label: "D", value: "Dividend-paying stocks outperform in all markets" },
        ],
        correctAnswer: "C",
        explanation: "Momentum strategies buy past winners; they have performed historically but can suffer sharp reversals.",
    },
    {
        questionKey: "expert-034",
        levelSlug: "expert",
        question: "What is the efficient market hypothesis (EMH) in its semi-strong form?",
        options: [
            { label: "A", value: "Prices reflect all publicly available information" },
            { label: "B", value: "Prices reflect only past prices" },
            { label: "C", value: "Prices never change" },
            { label: "D", value: "Prices reflect private inside information" },
        ],
        correctAnswer: "A",
        explanation: "Under semi-strong EMH, fundamental analysis cannot consistently produce excess returns because public news is already priced in.",
    },
    {
        questionKey: "expert-035",
        levelSlug: "expert",
        question: "What is 'arbitrage'?",
        options: [
            { label: "A", value: "Profiting from a price difference of the same asset without taking risk" },
            { label: "B", value: "Buying a stock because its price looks cheap compared with its own price last year" },
            { label: "C", value: "Betting on the direction of a market" },
            { label: "D", value: "Holding assets for many years" },
        ],
        correctAnswer: "A",
        explanation: "True arbitrage locks in a risk-free profit, and such opportunities tend to disappear quickly as traders exploit them.",
    },
    {
        questionKey: "expert-036",
        levelSlug: "expert",
        question: "What is 'currency hedging' used for in a foreign investment?",
        options: [
            { label: "A", value: "Eliminating all of the stock market risk in a foreign investment" },
            { label: "B", value: "Guaranteeing a profit in local currency" },
            { label: "C", value: "Reducing the effect of exchange-rate moves on returns" },
            { label: "D", value: "Avoiding tax in the foreign country" },
        ],
        correctAnswer: "C",
        explanation: "Unhedged foreign assets carry currency risk; hedging offsets it at a cost.",
    },
    {
        questionKey: "expert-037",
        levelSlug: "expert",
        question: "What does a rise in the credit spread of corporate bonds usually signal?",
        options: [
            { label: "A", value: "Investors see higher default risk or demand more compensation" },
            { label: "B", value: "Lower default risk across companies" },
            { label: "C", value: "That government bonds are falling" },
            { label: "D", value: "That central banks are cutting rates to zero" },
        ],
        correctAnswer: "A",
        explanation: "Wider spreads over Treasuries reflect rising perceived credit risk or reduced risk appetite.",
    },
    {
        questionKey: "expert-038",
        levelSlug: "expert",
        question: "What is the primary danger of 'overfitting' a backtested strategy?",
        options: [
            { label: "A", value: "It looks great on past data but fails on new data" },
            { label: "B", value: "It makes the trading costs of the strategy impossible to estimate" },
            { label: "C", value: "It breaks exchange rules" },
            { label: "D", value: "It makes the strategy too simple" },
        ],
        correctAnswer: "A",
        explanation: "A model tuned too closely to historical noise captures patterns that do not persist.",
    },
    {
        questionKey: "expert-039",
        levelSlug: "expert",
        question: "In a 60/40 stock-bond portfolio, why can correlation shifts matter?",
        options: [
            { label: "A", value: "Bonds rise whenever stocks rise, so diversification works perfectly" },
            { label: "B", value: "Correlation only affects dividend payments" },
            { label: "C", value: "If stocks and bonds fall together, diversification weakens" },
            { label: "D", value: "It changes the legal minimum allocation" },
        ],
        correctAnswer: "C",
        explanation: "In inflation shocks, stocks and bonds can fall simultaneously, reducing the usual cushion bonds provide.",
    },
    {
        questionKey: "expert-040",
        levelSlug: "expert",
        question: "What does gamma measure for an option?",
        options: [
            { label: "A", value: "How much the option loses each day from time decay" },
            { label: "B", value: "How the option price responds to interest rates" },
            { label: "C", value: "The option's sensitivity to dividends" },
            { label: "D", value: "How quickly delta changes as the underlying price moves" },
        ],
        correctAnswer: "D",
        explanation: "Gamma is the rate of change of delta; it is highest for at-the-money options near expiry, making hedging more demanding.",
    },
    {
        questionKey: "master-001",
        levelSlug: "master",
        question: "In the Fama-French three-factor model, which factors are added to market risk?",
        options: [
            { label: "A", value: "Size (small minus big) and value (high minus low book-to-market)" },
            { label: "B", value: "Momentum and quality" },
            { label: "C", value: "Inflation and interest rate changes" },
            { label: "D", value: "Liquidity and volatility" },
        ],
        correctAnswer: "A",
        explanation: "The three-factor model explains returns with market beta plus a size premium and a value premium.",
    },
    {
        questionKey: "master-002",
        levelSlug: "master",
        question: "What problem does the Black-Litterman model address?",
        options: [
            { label: "A", value: "Unstable, extreme weights from mean-variance optimization inputs" },
            { label: "B", value: "Calculating option prices when the volatility of the asset keeps changing" },
            { label: "C", value: "Estimating a company's cost of debt" },
            { label: "D", value: "Hedging currency risk in bond portfolios" },
        ],
        correctAnswer: "A",
        explanation: "It blends equilibrium market returns with investor views to give more stable, intuitive portfolio weights.",
    },
    {
        questionKey: "master-003",
        levelSlug: "master",
        question: "Why is mean-variance optimization sensitive to input errors?",
        options: [
            { label: "A", value: "It ignores risk entirely and focuses only on maximizing the average return" },
            { label: "B", value: "It only works with bonds" },
            { label: "C", value: "Small changes in expected returns can produce large changes in weights" },
            { label: "D", value: "It requires perfect market timing" },
        ],
        correctAnswer: "C",
        explanation: "The optimizer exploits estimated return differences, so estimation error is amplified into concentrated portfolios.",
    },
    {
        questionKey: "master-004",
        levelSlug: "master",
        question: "What is the minimum-variance portfolio?",
        options: [
            { label: "A", value: "The portfolio with the highest Sharpe ratio" },
            { label: "B", value: "The portfolio with equal weights" },
            { label: "C", value: "The portfolio with the lowest possible volatility" },
            { label: "D", value: "The portfolio with the highest return" },
        ],
        correctAnswer: "C",
        explanation: "It sits at the leftmost point of the efficient frontier and depends only on risk estimates, not expected returns.",
    },
    {
        questionKey: "master-005",
        levelSlug: "master",
        question: "What does 'tangency portfolio' mean in portfolio theory?",
        options: [
            { label: "A", value: "The portfolio that holds only risk-free assets such as Treasury bills" },
            { label: "B", value: "The risky portfolio with the highest Sharpe ratio" },
            { label: "C", value: "The portfolio that matches the index" },
            { label: "D", value: "The portfolio with the highest dividend yield" },
        ],
        correctAnswer: "B",
        explanation: "Combining it with the risk-free asset gives the best risk-return tradeoff on the capital market line.",
    },
    {
        questionKey: "master-006",
        levelSlug: "master",
        question: "What does a portfolio weight cap, such as 'no asset above 25%', do to the efficient frontier?",
        options: [
            { label: "A", value: "It generally reduces achievable return for a given risk" },
            { label: "B", value: "It increases achievable return" },
            { label: "C", value: "It tends to increase the achievable return for any given level of risk" },
            { label: "D", value: "It removes all risk from the portfolio" },
        ],
        correctAnswer: "A",
        explanation: "Adding constraints narrows the feasible set, so the constrained frontier cannot be better than the unconstrained one.",
    },
    {
        questionKey: "master-007",
        levelSlug: "master",
        question: "If no portfolio satisfying your constraints can reach a requested minimum return, what is the correct conclusion?",
        options: [
            { label: "A", value: "The optimizer must be broken" },
            { label: "B", value: "You should ignore the constraints" },
            { label: "C", value: "The target return becomes zero" },
            { label: "D", value: "The target is infeasible under those constraints" },
        ],
        correctAnswer: "D",
        explanation: "Infeasibility means constraints and target conflict; the correct response is to relax a constraint or lower the target.",
    },
    {
        questionKey: "master-008",
        levelSlug: "master",
        question: "What is the main limitation of using historical covariance estimates?",
        options: [
            { label: "A", value: "Correlations and volatilities change, especially in crises" },
            { label: "B", value: "They are exactly correct for all future periods in any market condition" },
            { label: "C", value: "They only apply to bonds" },
            { label: "D", value: "They cannot be computed from returns" },
        ],
        correctAnswer: "A",
        explanation: "Estimated relationships can break down in stress periods when diversification is needed most.",
    },
    {
        questionKey: "master-009",
        levelSlug: "master",
        question: "What is 'risk budgeting'?",
        options: [
            { label: "A", value: "Setting aside cash reserves to cover unexpected personal emergencies" },
            { label: "B", value: "Limiting fees paid to managers" },
            { label: "C", value: "Allocating a portfolio's total risk across positions or strategies" },
            { label: "D", value: "Choosing the cheapest broker" },
        ],
        correctAnswer: "C",
        explanation: "Risk budgets measure each position's contribution to total risk instead of just its capital weight.",
    },
    {
        questionKey: "master-010",
        levelSlug: "master",
        question: "What is 'marginal contribution to risk'?",
        options: [
            { label: "A", value: "The profit contributed by a single trade" },
            { label: "B", value: "How much portfolio risk changes with a small increase in a holding" },
            { label: "C", value: "The fee paid by one investor" },
            { label: "D", value: "The percent of capital in cash" },
        ],
        correctAnswer: "B",
        explanation: "It shows which positions drive volatility, helping balance risk rather than dollars.",
    },
    {
        questionKey: "master-011",
        levelSlug: "master",
        question: "What does a high 'turnover' ratio imply for a fund's investors?",
        options: [
            { label: "A", value: "Higher trading costs and potentially more taxable gains" },
            { label: "B", value: "Higher guaranteed returns" },
            { label: "C", value: "Lower volatility in the fund for the investors who hold it over time" },
            { label: "D", value: "More dividends" },
        ],
        correctAnswer: "A",
        explanation: "Frequent trading creates costs and, in taxable accounts, realized gains that reduce after-tax returns.",
    },
    {
        questionKey: "master-012",
        levelSlug: "master",
        question: "Under a classic bond pricing view, what is the price of a bond?",
        options: [
            { label: "A", value: "The present value of its coupons and principal" },
            { label: "B", value: "The sum of all its future coupon payments, without any discounting" },
            { label: "C", value: "Its face value always" },
            { label: "D", value: "The average of the last five trades" },
        ],
        correctAnswer: "A",
        explanation: "Price equals discounted future cash flows at the market yield, which is why prices move inversely to yields.",
    },
    {
        questionKey: "master-013",
        levelSlug: "master",
        question: "What is 'yield to maturity' (YTM)?",
        options: [
            { label: "A", value: "The current coupon divided by par value" },
            { label: "B", value: "The profit made on the first day of trading" },
            { label: "C", value: "The interest rate set by the central bank" },
            { label: "D", value: "The annualized return if a bond is held to maturity and all payments are made" },
        ],
        correctAnswer: "D",
        explanation: "YTM is the discount rate that equates the bond's price with its promised cash flows, assuming reinvestment at the same rate.",
    },
    {
        questionKey: "master-014",
        levelSlug: "master",
        question: "Why does a callable bond usually offer a higher yield than a similar non-callable bond?",
        options: [
            { label: "A", value: "It has no default risk" },
            { label: "B", value: "It has no default risk, because the issuer can always repay on demand" },
            { label: "C", value: "It pays interest only once" },
            { label: "D", value: "The issuer can redeem it early when rates fall, hurting the investor" },
        ],
        correctAnswer: "D",
        explanation: "The call option favors the issuer, so investors demand extra yield as compensation.",
    },
    {
        questionKey: "master-015",
        levelSlug: "master",
        question: "What does 'negative convexity' mean in practice for a bond holder?",
        options: [
            { label: "A", value: "Price gains from falling rates are limited, as with callable bonds" },
            { label: "B", value: "Prices stay flat whatever happens to yields over the life of the bond" },
            { label: "C", value: "Prices rise when rates rise" },
            { label: "D", value: "The bond pays negative interest" },
        ],
        correctAnswer: "A",
        explanation: "When prepayment or calls cap upside, price appreciation shrinks as yields fall while losses remain in rising-rate markets.",
    },
    {
        questionKey: "master-016",
        levelSlug: "master",
        question: "What is 'carry' in a bond or currency trade?",
        options: [
            { label: "A", value: "The cost of storing physical assets" },
            { label: "B", value: "The return earned from holding a position if prices do not change" },
            { label: "C", value: "A tax charged on large trades" },
            { label: "D", value: "The commission for a sale" },
        ],
        correctAnswer: "B",
        explanation: "Carry is income or yield differences collected by holding an asset, such as the interest-rate gap between currencies.",
    },
    {
        questionKey: "master-017",
        levelSlug: "master",
        question: "In a leveraged portfolio, what happens to the expected return and risk when leverage rises?",
        options: [
            { label: "A", value: "Expected return rises while the risk of the portfolio falls as well" },
            { label: "B", value: "Risk rises but return falls" },
            { label: "C", value: "Neither changes" },
            { label: "D", value: "Both expected return and risk rise, with larger losses possible" },
        ],
        correctAnswer: "D",
        explanation: "Borrowing amplifies exposure, so gains and losses are scaled, and costs of borrowing reduce the net benefit.",
    },
    {
        questionKey: "master-018",
        levelSlug: "master",
        question: "What is 'volatility drag'?",
        options: [
            { label: "A", value: "A fee that fund managers charge on funds with unusually volatile returns" },
            { label: "B", value: "Compounded growth is lower than average return when returns are volatile" },
            { label: "C", value: "A rule that stops trading on large moves" },
            { label: "D", value: "A bonus for holding risky assets" },
        ],
        correctAnswer: "B",
        explanation: "A +50% gain followed by a −50% loss leaves you down 25%, since losses compound against a larger base.",
    },
    {
        questionKey: "master-019",
        levelSlug: "master",
        question: "A portfolio loses 50%. What gain is needed to return to the original value?",
        options: [
            { label: "A", value: "50%" },
            { label: "B", value: "100%" },
            { label: "C", value: "25%" },
            { label: "D", value: "75%" },
        ],
        correctAnswer: "B",
        explanation: "After a 50% loss you hold half the money, so you need to double it, a 100% gain, to break even.",
    },
    {
        questionKey: "master-020",
        levelSlug: "master",
        question: "What is the primary risk of holding private equity or other illiquid assets?",
        options: [
            { label: "A", value: "They are cheaper than public assets, so investors always profit from them" },
            { label: "B", value: "They pay no returns" },
            { label: "C", value: "They have daily pricing" },
            { label: "D", value: "You may be unable to exit at fair value when you need cash" },
        ],
        correctAnswer: "D",
        explanation: "Illiquidity, infrequent valuations and long lock-ups make these assets hard to rebalance or sell in a downturn.",
    },
    {
        questionKey: "master-021",
        levelSlug: "master",
        question: "Why can smoothed valuations in private assets understate risk?",
        options: [
            { label: "A", value: "They increase the measured volatility by marking prices up too often each quarter" },
            { label: "B", value: "They are required to include dividends" },
            { label: "C", value: "Infrequent appraisals hide the true volatility of the underlying value" },
            { label: "D", value: "They only apply to bonds" },
        ],
        correctAnswer: "C",
        explanation: "Appraisal-based prices lag markets, producing lower measured volatility and correlation than economic reality.",
    },
    {
        questionKey: "master-022",
        levelSlug: "master",
        question: "What is 'adverse selection' in markets?",
        options: [
            { label: "A", value: "Trading against better-informed counterparties" },
            { label: "B", value: "Choosing a broker with high fees" },
            { label: "C", value: "Selecting a fund that pays dividends" },
            { label: "D", value: "Selling a stock before earnings" },
        ],
        correctAnswer: "A",
        explanation: "When one side knows more, the other tends to trade only when the informed side benefits, which widens spreads.",
    },
    {
        questionKey: "master-023",
        levelSlug: "master",
        question: "What is 'moral hazard' in finance?",
        options: [
            { label: "A", value: "Refusing to invest in companies that are seen as controversial or unethical" },
            { label: "B", value: "Misreporting earnings to regulators" },
            { label: "C", value: "Underestimating inflation" },
            { label: "D", value: "Taking more risk because someone else bears the cost" },
        ],
        correctAnswer: "D",
        explanation: "Examples include banks taking excess risk when they expect to be bailed out.",
    },
    {
        questionKey: "master-024",
        levelSlug: "master",
        question: "In behavioral finance, what is 'prospect theory' mainly about?",
        options: [
            { label: "A", value: "Investors always maximize expected value when they choose between risky gambles of any size" },
            { label: "B", value: "Markets are perfectly efficient" },
            { label: "C", value: "People value gains and losses relative to a reference point and fear losses more" },
            { label: "D", value: "Prices follow a random walk" },
        ],
        correctAnswer: "C",
        explanation: "Prospect theory explains why people sell winners too early and hold losers too long.",
    },
    {
        questionKey: "master-025",
        levelSlug: "master",
        question: "What is the 'disposition effect'?",
        options: [
            { label: "A", value: "Buying only dividend stocks" },
            { label: "B", value: "Selling winning investments too soon while holding losers" },
            { label: "C", value: "Selling everything at year-end" },
            { label: "D", value: "Holding too much cash" },
        ],
        correctAnswer: "B",
        explanation: "Investors prefer to realize gains and avoid realizing losses, which can hurt after-tax returns.",
    },
    {
        questionKey: "master-026",
        levelSlug: "master",
        question: "What does it mean when a company's ROIC exceeds its WACC?",
        options: [
            { label: "A", value: "It is destroying shareholder value" },
            { label: "B", value: "It is destroying value for shareholders, as returns fall below the cost of capital" },
            { label: "C", value: "It is creating economic value for investors" },
            { label: "D", value: "Its earnings are guaranteed to rise" },
        ],
        correctAnswer: "C",
        explanation: "Returns above the cost of capital mean each dollar invested earns more than its financing cost.",
    },
    {
        questionKey: "master-027",
        levelSlug: "master",
        question: "Why might a high P/E ratio be justified?",
        options: [
            { label: "A", value: "It always means the stock is overpriced and should be sold immediately" },
            { label: "B", value: "It always means earnings are falling" },
            { label: "C", value: "It shows high dividends" },
            { label: "D", value: "Strong expected growth, low risk or high returns on capital" },
        ],
        correctAnswer: "D",
        explanation: "P/E reflects expectations; high growth or durable profitability can warrant paying more per dollar of current earnings.",
    },
    {
        questionKey: "master-028",
        levelSlug: "master",
        question: "What is the 'Gordon growth model' used for?",
        options: [
            { label: "A", value: "Valuing a stock as dividends growing at a constant rate" },
            { label: "B", value: "Valuing a bond with floating coupons" },
            { label: "C", value: "Forecasting inflation" },
            { label: "D", value: "Pricing an option" },
        ],
        correctAnswer: "A",
        explanation: "The model values a stock as next dividend divided by (required return − growth rate), and breaks down if growth exceeds the required return.",
    },
    {
        questionKey: "master-029",
        levelSlug: "master",
        question: "In a DCF, why is the terminal value assumption so important?",
        options: [
            { label: "A", value: "It is always a very small share of the total estimated company value" },
            { label: "B", value: "It often makes up most of the total estimated value" },
            { label: "C", value: "It sets the company's tax rate" },
            { label: "D", value: "It determines the share count" },
        ],
        correctAnswer: "B",
        explanation: "For many companies a large share of value comes after the forecast period, so small changes in growth or discount rate matter a lot.",
    },
    {
        questionKey: "master-030",
        levelSlug: "master",
        question: "What do Treasury Inflation-Protected Securities (TIPS) protect against?",
        options: [
            { label: "A", value: "Default by the government that issued the bond in a financial crisis" },
            { label: "B", value: "Loss of purchasing power from inflation" },
            { label: "C", value: "Changes in tax law" },
            { label: "D", value: "Currency swings" },
        ],
        correctAnswer: "B",
        explanation: "TIPS principal adjusts with CPI, so real returns are protected, although prices still move with real interest rates.",
    },
    {
        questionKey: "master-031",
        levelSlug: "master",
        question: "What is the 'breakeven inflation rate'?",
        options: [
            { label: "A", value: "The inflation rate at which TIPS and nominal Treasuries earn the same return" },
            { label: "B", value: "The inflation rate that stops all price increases" },
            { label: "C", value: "The inflation rate set by the central bank" },
            { label: "D", value: "The rate where stocks equal bonds" },
        ],
        correctAnswer: "A",
        explanation: "It is roughly the nominal yield minus the TIPS real yield, reflecting market inflation expectations.",
    },
    {
        questionKey: "master-032",
        levelSlug: "master",
        question: "What is a 'liquidity trap' in macroeconomics?",
        options: [
            { label: "A", value: "Banks are forbidden by law from lending money to businesses and to ordinary households" },
            { label: "B", value: "Stocks cannot be sold" },
            { label: "C", value: "Interest rates are near zero and monetary policy has little effect on spending" },
            { label: "D", value: "Prices rise too fast to measure" },
        ],
        correctAnswer: "C",
        explanation: "When rates cannot fall further, additional money supply may sit idle, limiting central banks' influence.",
    },
    {
        questionKey: "master-033",
        levelSlug: "master",
        question: "What does 'quantitative easing' involve?",
        options: [
            { label: "A", value: "A central bank selling its gold reserves to raise money for the government budget" },
            { label: "B", value: "A central bank buying assets to lower long-term rates and add liquidity" },
            { label: "C", value: "Raising reserve requirements" },
            { label: "D", value: "Forbidding banks from buying bonds" },
        ],
        correctAnswer: "B",
        explanation: "QE expands the central bank balance sheet to push down long-term yields and support lending when policy rates are near zero.",
    },
    {
        questionKey: "master-034",
        levelSlug: "master",
        question: "How can a strong US dollar affect US multinational earnings?",
        options: [
            { label: "A", value: "Foreign sales translate into more dollars" },
            { label: "B", value: "It has no effect on any company" },
            { label: "C", value: "Foreign sales translate into fewer dollars, reducing reported earnings" },
            { label: "D", value: "It raises all domestic prices immediately" },
        ],
        correctAnswer: "C",
        explanation: "Revenues earned in weaker currencies are worth less when converted to dollars.",
    },
    {
        questionKey: "master-035",
        levelSlug: "master",
        question: "What is 'stagflation'?",
        options: [
            { label: "A", value: "Fast growth with falling prices and rising employment across industries" },
            { label: "B", value: "A stable economy with no change" },
            { label: "C", value: "Rapid growth with low inflation" },
            { label: "D", value: "Slow growth and high unemployment combined with high inflation" },
        ],
        correctAnswer: "D",
        explanation: "Stagflation is hard to fight because tools that reduce inflation can worsen growth and vice versa.",
    },
    {
        questionKey: "master-036",
        levelSlug: "master",
        question: "What is 'expected shortfall' superior to VaR at capturing?",
        options: [
            { label: "A", value: "The average gain on days when the market rises more than average" },
            { label: "B", value: "The severity of losses in the tail" },
            { label: "C", value: "The frequency of trades" },
            { label: "D", value: "The size of the dividend" },
        ],
        correctAnswer: "B",
        explanation: "Expected shortfall averages the worst outcomes, and it is also subadditive, making it a coherent risk measure.",
    },
    {
        questionKey: "master-037",
        levelSlug: "master",
        question: "What does stress testing a portfolio involve?",
        options: [
            { label: "A", value: "Increasing trading volume to test brokers" },
            { label: "B", value: "Selling a portion of the portfolio" },
            { label: "C", value: "Forecasting average returns" },
            { label: "D", value: "Evaluating losses under extreme but plausible scenarios" },
        ],
        correctAnswer: "D",
        explanation: "Stress tests like 2008 or a rate shock reveal vulnerabilities that normal statistics miss.",
    },
    {
        questionKey: "master-038",
        levelSlug: "master",
        question: "What is the 'diversification paradox' during a crisis?",
        options: [
            { label: "A", value: "Diversification doubles the returns of a portfolio whenever markets fall sharply together" },
            { label: "B", value: "Diversification increases volatility" },
            { label: "C", value: "Correlations rise so assets fall together when protection is needed most" },
            { label: "D", value: "Correlations always drop in crises" },
        ],
        correctAnswer: "C",
        explanation: "In sell-offs investors often liquidate everything, pushing asset correlations toward one.",
    },
    {
        questionKey: "master-039",
        levelSlug: "master",
        question: "What is the best description of a 'Black Swan' event?",
        options: [
            { label: "A", value: "A predictable seasonal decline in the market that repeats each year" },
            { label: "B", value: "A normal one-day price move" },
            { label: "C", value: "A rare, severe, surprising event with large impact" },
            { label: "D", value: "A regular dividend cut" },
        ],
        correctAnswer: "C",
        explanation: "The term, from Nassim Taleb, highlights that models relying on past data can miss extreme outliers.",
    },
    {
        questionKey: "master-040",
        levelSlug: "master",
        question: "What is the most reliable way to judge a manager's skill?",
        options: [
            { label: "A", value: "Look at last year's return" },
            { label: "B", value: "Look at how often they appear in the media" },
            { label: "C", value: "Look at the number of holdings only" },
            { label: "D", value: "Look at risk-adjusted returns over a long period, net of fees" },
        ],
        correctAnswer: "D",
        explanation: "Skill is hard to separate from luck; long track records, risk adjustment and costs give a fairer view.",
    },
];

// ============================================
// MAIN SEED FUNCTION
// Seeds in the correct order respecting FK constraints:
// Levels → Modules → Lessons → Module Quizzes → Level Quizzes
// ============================================

async function seedEducation() {
    console.log('=================================================================');
    console.log('🌱 SLAY THE BEAR — EDUCATION SEED STARTING');
    console.log('=================================================================\n');

    try {

        // ── SEED LEVELS ───────────────────────────────────────────────────
        console.log('📚 Seeding levels...');
        for (const level of levelsData) {
            await db
                .insert(educationLevels)
                .values(level)
                .onConflictDoUpdate({
                    target: educationLevels.slug,
                    set: {
                        title: level.title,
                        description: level.description,
                        order: level.order,
                        xpRequired: level.xpRequired,
                        isActive: level.isActive,
                        updatedAt: new Date(),
                    },
                });
        }
        console.log(`✅ Seeded ${levelsData.length} levels\n`);

        // ── SEED MODULES ──────────────────────────────────────────────────
        console.log('📖 Seeding modules...');

        // Fetch all levels to get their IDs
        const allLevels = await db.select().from(educationLevels);
        const levelMap = new Map(allLevels.map((l: { slug: string; id: string }) => [l.slug, l.id]));

        let modulesSeeded = 0;
        for (const module of modulesData) {
            const levelId = levelMap.get(module.levelSlug);
            if (!levelId) {
                console.warn(`⚠️  Level not found for slug: ${module.levelSlug}`);
                continue;
            }

            await db
                .insert(educationModules)
                .values({
                    levelId,
                    slug: module.slug,
                    title: module.title,
                    description: module.description,
                    order: module.order,
                    xpReward: module.xpReward,
                    estimatedMinutes: module.estimatedMinutes,
                })
                .onConflictDoUpdate({
                    target: educationModules.slug,
                    set: {
                        title: module.title,
                        description: module.description,
                        order: module.order,
                        xpReward: module.xpReward,
                        estimatedMinutes: module.estimatedMinutes,
                        updatedAt: new Date(),
                    },
                });
            modulesSeeded++;
        }
        console.log(`✅ Seeded ${modulesSeeded} modules\n`);

        // ── SEED LESSONS ──────────────────────────────────────────────────
        console.log('📝 Seeding lessons...');

        // Fetch all modules to get their IDs
        const allModules = await db.select().from(educationModules);
        const moduleMap = new Map(allModules.map((m: { slug: string; id: string }) => [m.slug, m.id]));

        let lessonsSeeded = 0;
        for (const lesson of lessonsData) {
            const moduleId = moduleMap.get(lesson.moduleSlug);
            if (!moduleId) {
                console.warn(`⚠️  Module not found for slug: ${lesson.moduleSlug}`);
                continue;
            }

            await db
                .insert(educationLessons)
                .values({
                    moduleId,
                    slug: lesson.slug,
                    title: lesson.title,
                    content: lesson.content,
                    order: lesson.order,
                    xpReward: lesson.xpReward,
                    estimatedMinutes: lesson.estimatedMinutes,
                })
                .onConflictDoUpdate({
                    target: educationLessons.slug,
                    set: {
                        title: lesson.title,
                        content: lesson.content,
                        order: lesson.order,
                        xpReward: lesson.xpReward,
                        estimatedMinutes: lesson.estimatedMinutes,
                        updatedAt: new Date(),
                    },
                });
            lessonsSeeded++;
        }
        console.log(`✅ Seeded ${lessonsSeeded} lessons\n`);

        // ── SEED MODULE QUIZZES ───────────────────────────────────────────
        console.log('🧠 Seeding module quizzes...');

        let moduleQuizzesSeeded = 0;
        for (const quiz of moduleQuizzesData) {
            const moduleId = moduleMap.get(quiz.moduleSlug);
            if (!moduleId) {
                console.warn(`⚠️  Module not found for slug: ${quiz.moduleSlug}`);
                continue;
            }

            await db
                .insert(educationModuleQuizzes)
                .values({
                    moduleId,
                    title: quiz.title,
                    questionCount: quiz.questionCount,
                    passThreshold: quiz.passThreshold,
                    xpReward: quiz.xpReward,
                    questions: quiz.questions,
                })
                .onConflictDoUpdate({
                    target: educationModuleQuizzes.moduleId,
                    set: {
                        title: quiz.title,
                        questionCount: quiz.questionCount,
                        passThreshold: quiz.passThreshold,
                        xpReward: quiz.xpReward,
                        questions: quiz.questions,
                        updatedAt: new Date(),
                    },
                });
            moduleQuizzesSeeded++;
        }
        console.log(`✅ Seeded ${moduleQuizzesSeeded} module quizzes\n`);

        // ── SEED LEVEL QUIZZES ────────────────────────────────────────────
        console.log('🏆 Seeding level quizzes...');

        let levelQuizzesSeeded = 0;
        for (const quiz of levelQuizzesData) {
            const levelId = levelMap.get(quiz.levelSlug);
            if (!levelId) {
                console.warn(`⚠️  Level not found for slug: ${quiz.levelSlug}`);
                continue;
            }

            await db
                .insert(educationLevelQuizzes)
                .values({
                    levelId,
                    title: quiz.title,
                    questionCount: quiz.questionCount,
                    passThreshold: quiz.passThreshold,
                    xpReward: quiz.xpReward,
                    questions: quiz.questions,
                })
                .onConflictDoUpdate({
                    target: educationLevelQuizzes.levelId,
                    set: {
                        title: quiz.title,
                        questionCount: quiz.questionCount,
                        passThreshold: quiz.passThreshold,
                        xpReward: quiz.xpReward,
                        questions: quiz.questions,
                        updatedAt: new Date(),
                    },
                });
            levelQuizzesSeeded++;
        }
        console.log(`✅ Seeded ${levelQuizzesSeeded} level quizzes\n`);

        // ── SEED DAILY CHALLENGE QUESTIONS ────────────────────────────────
        console.log('🎯 Seeding daily challenge questions...');
        let dailyQuestionsSeeded = 0;
        for (const q of dailyChallengeQuestionsData) {
            await db
                .insert(dailyChallengeQuestions)
                .values(q)
                .onConflictDoUpdate({
                    target: dailyChallengeQuestions.questionKey,
                    set: {
                        levelSlug: q.levelSlug,
                        question: q.question,
                        options: q.options,
                        correctAnswer: q.correctAnswer,
                        explanation: q.explanation,
                        updatedAt: new Date(),
                    },
                });
            dailyQuestionsSeeded++;
        }
        console.log(`✅ Seeded ${dailyQuestionsSeeded} daily challenge questions\n`);

        // ── SUMMARY ───────────────────────────────────────────────────────
        console.log('=================================================================');
        console.log(`🏆 SUCCESS: Education seed complete!`);
        console.log(`   📚 Levels:         ${levelsData.length}`);
        console.log(`   📖 Modules:        ${modulesSeeded}`);
        console.log(`   📝 Lessons:        ${lessonsSeeded}`);
        console.log(`   🧠 Module Quizzes: ${moduleQuizzesSeeded}`);
        console.log(`   🏆 Level Quizzes:  ${levelQuizzesSeeded}`);
        console.log(`   🎯 Daily Questions: ${dailyQuestionsSeeded}`);
        console.log('=================================================================\n');

    } catch (error: any) {
        console.error('❌ Education seed failed:', error.message || error);
        process.exit(1);
    }

    process.exit(0);
}

seedEducation();