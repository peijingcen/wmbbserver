/**
 * Created by willwoo on 6/6/2017.
 */

'use strict';

var mysql_query = require('../mysql/mysql_query');
//备注列表
module.exports.getComms = function (userName, cons, callback) {
  mysql_query('SELECT ta.consComm, ta.cons, ta.`user`, tb.`name`, tb.userAcco, ta.comm, ta.commTime FROM wm_consComm ta ' +
    'INNER JOIN wm_user tb ON ta.`user` = tb.`user` LEFT JOIN wm_comp tc ON tb.comp = tc.comp ' +
    'LEFT JOIN wm_user td ON td.`user` = tc.admi AND tc.comp = td.comp ' +
    'WHERE ((tb.userAcco = ? or (tb.mobi = ? and tb.mobiBind = 1)) OR (td.userAcco = ? or (td.mobi = ? and td.mobiBind = 1))) ' +
    'AND ta.cons = ?', [userName, userName, userName, userName, cons], callback);
};

//添加备注
module.exports.makeComm = function(userName, cons, comm, callback) {
  mysql_query('select tb.consComm, ta.user from wm_user ta left join wm_consComm tb on tb.cons = ? and tb.user = ta.user ' +
    'where ta.userAcco = ? or (ta.mobi = ? and ta.mobiBind = 1);', [cons, userName, userName], function (err, result) {
    if (result[0].consComm) {
      mysql_query('update wm_consComm set comm = ?, commTime = NOW() where consComm = ?;', [comm, result[0].consComm], callback);
    }
    else {
      mysql_query('insert into wm_consComm (cons, user, comm, commTime) values (?, ?, ?, NOW());', [cons, result[0].user, comm], callback);
    }
  });
};
