/**
 * Created by willwoo on 6/6/2017.
 */

'use strict';

var mysql_query = require('../mysql/mysql_query');

module.exports.getComms = function (userName, enqu, callback) {
  mysql_query('SELECT ta.enquComm, ta.enqu, ta.`user`, tb.`name`, tb.userAcco, ta.comm, ta.commTime FROM wm_enquComm ta ' +
    'INNER JOIN wm_user tb ON ta.`user` = tb.`user` LEFT JOIN wm_comp tc ON tb.comp = tc.comp ' +
    'LEFT JOIN wm_user td ON td.`user` = tc.admi AND tc.comp = td.comp ' +
    'WHERE ((tb.userAcco = ? or (tb.mobi = ? and tb.mobiBind = 1)) OR (td.userAcco = ? or (td.mobi = ? and td.mobiBind = 1))) ' +
    'AND ta.enqu = ?', [userName, userName, userName, userName, enqu], callback);
};

module.exports.makeComm = function(userName, enqu, comm, callback) {
  mysql_query('select tb.enquComm, ta.user from wm_user ta left join wm_enquComm tb on tb.enqu = ? and tb.user = ta.user ' +
    'where ta.userAcco = ? or (ta.mobi = ? and ta.mobiBind = 1);', [enqu, userName, userName], function (err, result) {
    if (result[0].enquComm) {
      mysql_query('update wm_enquComm set comm = ?, commTime = NOW() where enquComm = ?;', [comm, result[0].enquComm], callback);
    }
    else {
      mysql_query('insert into wm_enquComm (enqu, user, comm, commTime) values (?, ?, ?, NOW());', [enqu, result[0].user, comm], callback);
    }
  });
};