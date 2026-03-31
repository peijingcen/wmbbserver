'use strict';

var mysql_query = require('../mysql/mysql_query');

//详情
module.exports.getTrade = function(trade, callback) {
  mysql_query('SELECT ta.trade, ta.serv, tb.servName, ta.trans, ta.voyage, ta.billNum, ta.cartNum, ta.curr, ta.depo, '+
    'ta.expiTime, ta.tradeTarget, ta.stat, ta.payUser, tc.`name` payUserName,tc.comp payComp, td.compAlia payCompAlia, '+
    'ta.receUser, tg.`name` receUserName, '+
    'tg.comp receComp, th.compAlia receCompAlia '+
    'FROM wm_trade ta LEFT JOIN wm_serv tb ON ta.serv = tb.serv '+
    'LEFT JOIN wm_user tc ON ta.payUser = tc.`user` '+
    'LEFT JOIN wm_comp td ON tc.comp = td.comp '+
    'LEFT JOIN wm_user tg ON ta.receUser = tg.`user` ' +
    'LEFT JOIN wm_comp th ON tg.comp = th.comp '+
    'WHERE ta.trade = ?;',
    [trade], callback);
};