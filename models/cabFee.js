'use strict';

var mysql_query = require('../mysql/mysql_query');

//获取仓库费用
module.exports.getCabFee = function(servCons, serv, depaPort, curr, callback) {
  mysql_query('SELECT cabFee, curr, 20GP, 40GP, 40HQ, 45HQ, 40NOR, 20OT, 40OT, 20FR, 40FR, 20RF, 40RF, RTMiLCL, RTMiBB, KGAi FROM wm_cabFee ' +
    'WHERE servCons = ? AND serv = ? AND port = ? AND curr = ?;',
    [servCons, serv, depaPort, curr], callback);
};