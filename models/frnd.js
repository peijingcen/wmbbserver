'use strict';

var mysql_query = require('../mysql/mysql_query');

//列表
module.exports.getFrnds = function(userAcco, yuser, callback) {
  var param = [];
  var sql = 'SELECT ta.frnd, ta.fgrp, ta.`user` AS yuser, tc.`name` AS yuserName, ta.labe, tc.userAcco AS yuserAcco '+
    'FROM wm_frnd AS ta INNER JOIN wm_fgrp AS tb ON ta.fgrp = tb.fgrp '+
    'INNER JOIN wm_user AS tc ON ta.`user` = tc.`user` INNER JOIN wm_user AS td ON tb.`user` = td.`user` '+
    'WHERE (td.userAcco = ? OR (td.mobi = ? AND td.mobiBind = 1)) ';
  param.push(userAcco, userAcco);
  if (yuser && yuser != '0') {
    sql += ' AND ta.user = ? ';
    param.push(yuser);
  }
  sql += ';';
  mysql_query(sql, param, callback);
};

//在线状态
module.exports.getFrndStatus = function(userAcco, yuser, callback) {
  if (yuser > 0){
    mysql_query('SELECT `user` AS yuser, chatHost, chatPort, info, timestampDiff(SECOND, beatTime, now()) beat ' +
      'FROM wm_user WHERE user = ?;', [yuser], callback);
  }
  else {
    mysql_query('SELECT ta.frnd, ta.`user` AS yuser, tc.chatHost, tc.chatPort , tc.info, timestampDiff(SECOND, tc.beatTime, now()) beat '+
      'FROM wm_frnd AS ta INNER JOIN wm_fgrp AS tb ON ta.fgrp = tb.fgrp '+
      'INNER JOIN wm_user AS tc ON ta.`user` = tc.`user` INNER JOIN wm_user AS td ON tb.`user` = td.`user` '+
      'WHERE td.userAcco = ? OR (td.mobi = ? AND td.mobiBind = 1);', [userAcco, userAcco], callback);
  }
};

//验证好友存在性
module.exports.existsFrnd = function(userAcco, otherUser, callback) {
  mysql_query('SELECT 1 FROM wm_frnd AS ta INNER JOIN wm_fgrp AS tb ON ta.fgrp = tb.fgrp '+
    'INNER JOIN wm_user AS tc ON ta.`user` = tc.`user` INNER JOIN wm_user AS td ON tb.`user` = td.`user` '+
    'WHERE (td.userAcco = ? OR (td.mobi = ? AND td.mobiBind = 1)) AND ta.user = ? '+
    'UNION ALL SELECT 1 FROM wm_user WHERE (userAcco = ? OR (mobi = ? AND mobiBind = 1)) AND `user` = ?;',
    [userAcco, userAcco, otherUser, userAcco, userAcco, otherUser], callback);
};

//添加
module.exports.addFrnd = function(userAcco, otherUser, fgrp, labe, callback) {
  mysql_query('INSERT INTO wm_frnd (`user`, fgrp, labe) SELECT ?, tb.fgrp, ? FROM wm_user AS ta '+
    'INNER JOIN wm_fgrp AS tb ON ta.user = tb.user WHERE tb.fgrp = ? AND (ta.userAcco = ? OR (ta.mobi = ? AND ta.mobiBind = 1)) ;',
    [otherUser, labe, fgrp, userAcco, userAcco], callback);
};

//验证分组
module.exports.checkFgrp = function(userAcco, fgrp, callback) {
  mysql_query('SELECT tb.fgrp FROM wm_user AS ta INNER JOIN wm_fgrp AS tb ON ta.user = tb.user '+
    'WHERE (ta.userAcco = ? OR (ta.mobi = ? AND ta.mobiBind = 1)) AND tb.fgrp = ?;',
    [userAcco, userAcco, fgrp], callback);
};

//编辑
module.exports.editFrnd = function(frnd, fgrp, labe, callback) {
  mysql_query('UPDATE wm_frnd SET fgrp = ?, labe = ? WHERE frnd = ? ;',
    [fgrp, labe, frnd], callback);
};

//删除前确认
module.exports.checkFrnd = function(userAcco, frnd, callback) {
  mysql_query('SELECT 1 FROM wm_frnd AS ta INNER JOIN wm_fgrp AS tb ON ta.fgrp = tb.fgrp INNER JOIN wm_user AS tc '+
    'ON tb.`user` = tc.`user` WHERE (tc.userAcco = ? OR (tc.mobi = ? AND tc.mobiBind = 1)) AND ta.frnd = ?;',
    [userAcco, userAcco, frnd], callback);
};

//删除
module.exports.delFrnd = function (frnd, callback){
  mysql_query('DELETE FROM wm_frnd WHERE frnd = ? ;', [frnd], callback);
};