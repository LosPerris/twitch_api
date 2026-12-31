/** Fragmento i18n: analytics (en). */
export const analytics = {
analytics: {
        other: 'Other',
        prevPage: 'Previous page',
        nextPage: 'Next page',
        rangeGroup: 'Time range',
        kpis: {
            title: 'Global Performance',
            info: 'Summary of the range you pick: how many requests there were, how many failed, how long they took, and how many different commands were used.',
            today: 'Today',
            sevenDays: '7d',
            thirtyDays: '30d',
            requests: 'Total Requests',
            successRate: 'Success Rate',
            latency: 'Avg Latency',
            commands: 'Commands Used',
            requestsToday: 'Requests today',
            requests7d: 'Requests in 7 days',
            requests30d: 'Requests in 30 days',
            successToday: 'Success today',
            success7d: 'Success in 7 days',
            success30d: 'Success in 30 days',
            latencyToday: 'Response time today',
            latency7d: 'Response time in 7 days',
            latency30d: 'Response time in 30 days',
            commandsToday: 'Unique commands today',
            commands7d: 'Unique commands in 7 days',
            commands30d: 'Unique commands in 30 days'
        },
        todayChart: {
            title: 'Activity Today',
            info: 'Each bar is a command used today. One part is successful replies and the other is errors.',
            success: 'Successes',
            errors: 'Errors',
            successRate: 'Success Rate',
            total: 'Total Requests',
            noData: 'No activity today yet',
            noDataSub: 'When you use a command in chat, the breakdown will show up here.'
        },
        latencyChart: {
            title: 'Performance & Latency',
            info: 'Compares how often each command was used and its average response time in milliseconds. Use it to see which one is slow.',
            noData: 'No measurements yet',
            noDataSub: 'Latency shows up once your commands start getting used.',
            latency: 'Avg Latency',
            colCommand: 'Command',
            colRequests: 'Count',
            colLatency: 'Latency'
        },
        areaChart: {
            title7d: 'Traffic & Errors (7 days)',
            title30d: 'Traffic & Errors (30 days)',
            info7d: 'Requests and errors for each day in the last week. Today keeps updating as commands are used.',
            info30d: 'Requests and errors for each day in the last month. Today keeps updating as commands are used.',
            requests: 'Requests',
            errors: 'Errors',
            noData7d: 'No traffic this week',
            noData30d: 'No traffic in 30 days',
            noDataSub7d: 'When requests come in, you will see the last 7 days here.',
            noDataSub30d: 'When requests come in, you will see the last 30 days here.'
        },
        leaderboard: {
            title: 'Top Users',
            infoToday: 'Who used your commands the most today. The number is total uses, not distinct people.',
            info7d: 'Who used your commands the most in 7 days. The number is total uses, not distinct people.',
            info30d: 'Who used your commands the most in 30 days. The number is total uses, not distinct people.',
            noData: 'No interactions yet',
            noDataSub: 'Viewers will appear here when they use your commands.',
            rankingToday: 'Top Today',
            ranking7d: 'Top 7 Days',
            ranking30d: 'Top 30 Days',
            totalInteractions: 'interactions',
            totalInteractionsTooltip: 'Sum of every use in the period. Each time someone runs a command counts as one.',
            unitSingular: 'use',
            unitPlural: 'uses',
            colUser: 'User',
            colUses: 'Uses'
        }
    }
};
