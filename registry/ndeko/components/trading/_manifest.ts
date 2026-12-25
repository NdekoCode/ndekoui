import type { ComponentManifest } from '@/registry/ndeko/components/types';

export const manifest: ComponentManifest = [
  {
    name: 'trading-01',
    source: 'ndeko',
    title: 'Live watchlist',
    description:
      'A list of symbols that ticks, with today drawn in small, a filter, a pause and rows you can remove.',
  },
  {
    name: 'trading-02',
    source: 'ndeko',
    title: 'Candle chart with indicators',
    description:
      'A candle chart that changes interval and adds moving averages or volume from a menu.',
  },
  {
    name: 'trading-03',
    source: 'ndeko',
    title: 'Live order book',
    description:
      'An order book that groups prices, marks your own orders and shows which side presses harder.',
  },
  {
    name: 'trading-04',
    source: 'ndeko',
    title: 'Order ticket',
    description:
      'A ticket for market, limit and stop orders that works out cost, fee and what your cash covers.',
  },
  {
    name: 'trading-05',
    source: 'ndeko',
    title: 'Hold to place',
    description:
      'An order check whose price expires, with a button to hold until its bar is full.',
  },
  {
    name: 'trading-06',
    source: 'ndeko',
    title: 'Positions table',
    description:
      'Open positions with live profit, columns to sort, totals and a question before one is closed.',
  },
  {
    name: 'trading-07',
    source: 'ndeko',
    title: 'Open orders',
    description:
      'Orders that wait, with the part already filled, an edit in place and a cancel you can undo.',
  },
  {
    name: 'trading-08',
    source: 'ndeko',
    title: 'Trade tape',
    description:
      'Trades as they print, with a bar for their size, a filter for large ones and a pause.',
  },
  {
    name: 'trading-09',
    source: 'ndeko',
    title: 'Depth chart',
    description:
      'The order book added up on each side, with the cost of taking every share up to a price.',
  },
  {
    name: 'trading-10',
    source: 'ndeko',
    title: 'Market movers',
    description:
      'Gainers, losers and the most traded, with rows that slide to their new rank.',
  },
  {
    name: 'trading-11',
    source: 'ndeko',
    title: 'Ticker tape',
    description:
      'A strip of prices that scrolls, waits while you point at it and stops with a button.',
  },
  {
    name: 'trading-12',
    source: 'ndeko',
    title: 'Price alert',
    description:
      'An alert set by typing a price or sliding a distance, with a list to switch off or delete.',
  },
  {
    name: 'trading-13',
    source: 'ndeko',
    title: 'Symbol search',
    description:
      'A search by symbol, company or sector that keeps recent picks and adds to a watchlist.',
  },
  {
    name: 'trading-14',
    source: 'ndeko',
    title: 'Rebalance an allocation',
    description:
      'Targets on sliders, and the exact trades that bring the portfolio back to them.',
  },
  {
    name: 'trading-15',
    source: 'ndeko',
    title: 'Performance against an index',
    description:
      'Two lines from the same start, with the gap between them read at any date.',
  },
  {
    name: 'trading-16',
    source: 'ndeko',
    title: 'Position size calculator',
    description:
      'The number of shares to buy from the entry, the stop and the part of the account at risk.',
  },
  {
    name: 'trading-17',
    source: 'ndeko',
    title: 'Economic calendar',
    description:
      'Releases by day and impact, with what was expected, what came out and a reminder.',
  },
  {
    name: 'trading-18',
    source: 'ndeko',
    title: 'Options chain',
    description:
      'Calls and puts around their strike, with the break-even price of the contract you pick.',
  },
  {
    name: 'trading-19',
    source: 'ndeko',
    title: 'Sector heat map',
    description:
      'Sectors sized by worth and tinted by change, each one opening onto its companies.',
  },
  {
    name: 'trading-20',
    source: 'ndeko',
    title: 'News by symbol',
    description:
      'Stories tied to a symbol, with the price move since, a saved list and new ones on request.',
  },
  {
    name: 'trading-21',
    source: 'ndeko',
    title: 'Stop and target by drag',
    description:
      'Two lines to drag on the chart, with the loss, the gain and their ratio as you move.',
  },
  {
    name: 'trading-22',
    source: 'ndeko',
    title: 'Margin meter',
    description:
      'An account summary that shows how far prices can fall before a margin call.',
  },
];
